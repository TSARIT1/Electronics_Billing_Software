import { useState, useEffect } from "react";
import {
  AlertTriangle,
  BadgeDollarSign,
  CalendarRange,
  Wallet,
} from "lucide-react";
import StatCard from "../../components/cards/StatCard";
import Card from "../../components/ui/Card";
import SalesBarChart from "../../components/charts/SalesBarChart";
import DonutChart from "../../components/charts/DonutChart";
import { dashboardAPI } from "../../services/api";

const donutColors = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444"];
const categoryBreakdown = [];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setStats(null);
        setSalesData([]);
        setLoading(false);
        return;
      }

      try {
        const [statsRes, salesRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getSalesOverview(),
        ]);
        setStats(statsRes.data);
        setSalesData(salesRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
        setStats(null);
        setSalesData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statIcons = [Wallet, CalendarRange, BadgeDollarSign, AlertTriangle];

  const dashboardStats = stats
    ? [
        { title: "Monthly Sales", value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, change: "+12.5%" },
        { title: "Weekly Sales", value: `₹${(stats.weeklySales || 0).toLocaleString()}`, change: "+5.2%" },
        { title: "Today's Sales", value: `₹${(stats.todaySales || 0).toLocaleString()}`, change: "+2.1%" },
        { title: "Stock Alerts", value: `${stats.lowStockCount || 0} Items`, change: "-3.4%" },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {dashboardStats.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat, index) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              change={stat.change}
              icon={statIcons[index]}
              accent={index === 3 ? "danger" : "primary"}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-col gap-3 border-b border-card-border px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-base font-semibold text-text-main">
                Sales Overview
              </h3>
              <p className="text-xs text-text-muted">
                Monthly performance snapshot
              </p>
            </div>
          </div>
          <div className="p-5">
            {salesData.length > 0 ? (
              <SalesBarChart data={salesData} />
            ) : (
              <p className="text-text-muted text-sm text-center py-8">No sales data yet</p>
            )}
          </div>
        </Card>

        <Card>
          <div className="border-b border-card-border px-5 py-4">
            <h3 className="text-base font-semibold text-text-main">
              Category Breakdown
            </h3>
            <p className="text-xs text-text-muted">Sales by category</p>
          </div>
          <div className="p-5">
            {categoryBreakdown.length > 0 ? (
              <>
                <DonutChart data={categoryBreakdown} colors={donutColors} />
                <div className="mt-4 space-y-2 text-sm">
                  {categoryBreakdown.map((item, index) => (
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
                Category breakdown will appear once live sales data is available.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;