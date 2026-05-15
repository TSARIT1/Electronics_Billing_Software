import { useEffect, useState } from "react";
import { BarChart4, CreditCard, Landmark, TrendingUp } from "lucide-react";
import StatCard from "../../components/cards/StatCard";
import Card from "../../components/ui/Card";
import RevenueLineChart from "../../components/charts/LineChart";
import DonutChart from "../../components/charts/DonutChart";
import { reportAPI } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";

const donutColors = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444"];

const emptyReportCards = [
  { title: "Total Revenue", value: formatCurrency(0) },
  { title: "Purchases", value: formatCurrency(0) },
  { title: "Profit", value: formatCurrency(0) },
  { title: "Avg Order Value", value: formatCurrency(0) },
];

const buildReportCards = (stats) => [
  { title: "Total Revenue", value: formatCurrency(stats.totalRevenue) },
  { title: "Purchases", value: formatCurrency(stats.totalPurchases) },
  { title: "Profit", value: formatCurrency(stats.profit) },
  { title: "Avg Order Value", value: formatCurrency(stats.avgOrderValue) },
];

const Reports = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await reportAPI.getStats();
        setStats(response.data || null);
      } catch (error) {
        console.error("Failed to fetch report data", error);
        setStats(null);
      }
    };

    loadReports();
  }, []);

  const reportCards = stats ? buildReportCards(stats) : emptyReportCards;
  const paymentMethods = stats?.paymentMethods || [];
  const revenueVsPurchases = stats?.revenueVsPurchases || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={reportCards[0].title}
          value={reportCards[0].value}
          icon={TrendingUp}
        />
        <StatCard
          title={reportCards[1].title}
          value={reportCards[1].value}
          icon={Landmark}
          accent="warning"
        />
        <StatCard
          title={reportCards[2].title}
          value={reportCards[2].value}
          icon={BarChart4}
          accent="success"
        />
        <StatCard
          title={reportCards[3].title}
          value={reportCards[3].value}
          icon={CreditCard}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="border-b border-card-border px-5 py-4">
            <h3 className="text-base font-semibold text-text-main">
              Revenue vs Purchases
            </h3>
            <p className="text-xs text-text-muted">Monthly comparison</p>
          </div>
          <div className="p-5">
            {revenueVsPurchases.length > 0 ? (
              <RevenueLineChart data={revenueVsPurchases} />
            ) : (
              <p className="py-8 text-center text-sm text-text-muted">
                No revenue data available yet.
              </p>
            )}
          </div>
        </Card>

        <Card>
          <div className="border-b border-card-border px-5 py-4">
            <h3 className="text-base font-semibold text-text-main">
              Payment Methods
            </h3>
            <p className="text-xs text-text-muted">Channel distribution</p>
          </div>
          <div className="p-5">
            {paymentMethods.length > 0 ? (
              <>
                <DonutChart data={paymentMethods} colors={donutColors} />
                <div className="mt-4 space-y-2 text-sm">
                  {paymentMethods.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: donutColors[index] }}
                      />
                      <span className="text-text-muted">{item.name}</span>
                      <span className="ml-auto font-semibold text-text-main">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="py-8 text-center text-sm text-text-muted">
                No payment method breakdown available yet.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
