import { Pencil, Trash2 } from "lucide-react";
import Badge from "../ui/Badge";

const getStatusVariant = (status) => {
  if (status === "In Stock") return "success";
  if (status === "Low") return "warning";
  if (status === "Critical") return "danger";
  return "neutral";
};

const InventoryTable = ({ data }) => (
  <div className="overflow-hidden rounded-2xl border border-card-border bg-white shadow-card">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
        <tr>
            <th className="px-5 py-4">Product Name</th>
            <th className="px-5 py-4">SKU</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">HSN Code</th>
            <th className="px-5 py-4">Cost Price</th>
            <th className="px-5 py-4">Sell Price</th>
            <th className="px-5 py-4">Stock</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Actions</th>
        </tr>
        </thead>
        <tbody className="text-text-main">
          {data.map((row) => (
            <tr key={row.sku} className="border-t border-card-border transition hover:bg-slate-50/70">
              <td className="px-5 py-4 font-medium">{row.name}</td>
              <td className="px-5 py-4 text-text-muted">{row.sku}</td>
              <td className="px-5 py-4 text-text-muted">{row.category}</td>
              <td className="px-5 py-4 text-text-muted">{row.hsn}</td>
              <td className="px-5 py-4 text-text-muted">{row.cost}</td>
              <td className="px-5 py-4 text-text-muted">{row.price}</td>
              <td className="px-5 py-4 text-text-muted">{row.stock}</td>
              <td className="px-5 py-4">
                <Badge variant={getStatusVariant(row.status)}>{row.status}</Badge>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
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

export default InventoryTable;
