import { useEffect, useState } from "react";
import { FileDown, ReceiptIndianRupee, RefreshCw } from "lucide-react";
import StatCard from "../../components/cards/StatCard";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import BillHistoryTable from "../../components/tables/BillHistoryTable";
import { billAPI } from "../../services/api";
import {
  formatCurrency,
  formatDate,
  formatInteger,
  toNumber,
} from "../../utils/formatters";
import { paperSizeOptions, printBillDocument } from "../../utils/printDocuments";

const mapBill = (bill) => ({
  recordId: bill.id,
  id: bill.invoiceNo ?? bill.id ?? "",
  customer: bill.customer?.name ?? "Walk-in Customer",
  date: formatDate(bill.date),
  items: Array.isArray(bill.items) ? bill.items.length : toNumber(bill.items),
  total: formatCurrency(bill.total),
  payment: bill.paymentMode || "N/A",
  status: bill.status || "Paid",
});

const buildBillCards = (stats, returnsCount) => [
  { title: "Total Bills", value: formatInteger(stats.totalBills) },
  { title: "Revenue", value: formatCurrency(stats.totalRevenue) },
  { title: "Returns", value: formatInteger(returnsCount) },
];

const BillHistory = () => {
  const [bills, setBills] = useState([]);
  const [stats, setStats] = useState(null);
  const [printFormat, setPrintFormat] = useState("A5");

  useEffect(() => {
    const loadBills = async () => {
      try {
        const [billsResponse, statsResponse] = await Promise.all([
          billAPI.getAll(),
          billAPI.getStats(),
        ]);

        setBills((billsResponse.data || []).map(mapBill));
        setStats(statsResponse.data || null);
      } catch (error) {
        console.error("Failed to fetch bill history data", error);
          setBills([]);
        setStats(null);
      }
    };

    loadBills();
  }, []);

  const handlePrintBill = async (billRow) => {
    try {
      if (!billRow.recordId) {
        printBillDocument({
          bill: billRow,
          items: [],
          format: printFormat,
        });
        return;
      }

      const response = await billAPI.getById(billRow.recordId);
      const bill = response.data;
      printBillDocument({
        bill,
        items: Array.isArray(bill.items) ? bill.items : [],
        format: printFormat,
      });
    } catch (error) {
      console.error("Failed to print bill", error);
      printBillDocument({
        bill: billRow,
        items: [],
        format: printFormat,
      });
    }
  };

  const returnsCount = bills.filter((bill) => bill.status === "Returned").length;
  const billHistoryCards = stats != null ? buildBillCards(stats, returnsCount) : [];

  return (
    <div className="space-y-6">
      {billHistoryCards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title={billHistoryCards[0].title}
            value={billHistoryCards[0].value}
            icon={ReceiptIndianRupee}
          />
          <StatCard
            title={billHistoryCards[1].title}
            value={billHistoryCards[1].value}
            icon={FileDown}
            accent="success"
          />
          <StatCard
            title={billHistoryCards[2].title}
            value={billHistoryCards[2].value}
            icon={RefreshCw}
            accent="warning"
          />
        </div>
      )}

      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-semibold text-text-main">
              Bill History
            </h3>
            <p className="text-xs text-text-muted">
              Recent invoices and payment status
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput placeholder="Search bills" />
            <select
              value={printFormat}
              onChange={(event) => setPrintFormat(event.target.value)}
              className="rounded-xl border border-card-border bg-white px-3 py-2 text-xs font-medium text-text-main outline-none"
            >
              {paperSizeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button variant="ghost">Export</Button>
          </div>
        </div>

        <div className="mt-5">
          <BillHistoryTable data={bills} onPrint={handlePrintBill} />
        </div>
      </Card>
    </div>
  );
};

export default BillHistory;
