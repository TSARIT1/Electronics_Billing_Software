import { Eye, Pencil, Printer, Trash2 } from "lucide-react";
import Badge from "../ui/Badge";

const statusVariant = (status) => {
  if (status === "Delivered") return "success";
  if (status === "Processing") return "warning";
  if (status === "Pending") return "danger";
  return "neutral";
};

const PurchaseTable = ({ data, onPrint }) => (
  <div className="overflow-hidden rounded-2xl border border-card-border bg-white shadow-card">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
        <tr>
            <th className="px-5 py-4">Order ID</th>
            <th className="px-5 py-4">Supplier</th>
            <th className="px-5 py-4">Date</th>
            <th className="px-5 py-4">Items</th>
            <th className="px-5 py-4">Amount</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Actions</th>
        </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id} className="border-t border-card-border transition hover:bg-slate-50/70">
              <td className="px-5 py-4 font-medium text-text-main">{row.id}</td>
              <td className="px-5 py-4 text-text-muted">{row.supplier}</td>
              <td className="px-5 py-4 text-text-muted">{row.date}</td>
              <td className="px-5 py-4 text-text-muted">{row.items}</td>
              <td className="px-5 py-4 font-medium text-text-main">{row.amount}</td>
              <td className="px-5 py-4">
                <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPrint?.(row)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-white text-text-muted transition hover:border-primary/30 hover:text-primary"
                  >
                    <Printer size={14} />
                  </button>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-white text-text-muted transition hover:border-primary/30 hover:text-primary"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-white text-text-muted transition hover:border-primary/30 hover:text-primary"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-white text-text-muted transition hover:border-danger/30 hover:text-danger"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default PurchaseTable;
