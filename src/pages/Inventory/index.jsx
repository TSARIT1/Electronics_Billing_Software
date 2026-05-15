import { useEffect, useMemo, useState } from "react";
import { PackagePlus } from "lucide-react";
import toast from "react-hot-toast";
import StatCard from "../../components/cards/StatCard";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import InventoryTable from "../../components/tables/InventoryTable";
import AddProductModal from "../../components/modals/AddProductModal";
import { productAPI } from "../../services/api";
import {
  formatCurrency,
  formatInteger,
  toNumber,
} from "../../utils/formatters";

const tabs = ["All", "Low Stock", "Out of Stock"];

const resolveStatus = (stock, status) =>
  status || (stock <= 5 ? "Critical" : stock <= 10 ? "Low" : "In Stock");

const mapProduct = (product) => {
  const stock = Math.max(0, Math.trunc(toNumber(product.stock)));

  return {
    id: product.id ?? product.sku,
    name: product.name ?? "",
    sku: product.sku ?? "",
    category: product.category?.name ?? product.category ?? "Uncategorized",
    hsn: product.hsn ?? "-",
    cost: formatCurrency(product.cost),
    price: formatCurrency(product.price),
    stock,
    status: resolveStatus(stock, product.status),
  };
};

const buildInventoryCards = (stats) => [
  { title: "Total Products", value: formatInteger(stats.totalProducts) },
  { title: "Total Stock Units", value: formatInteger(stats.totalStockUnits) },
  { title: "Inventory Value", value: formatCurrency(stats.inventoryValue) },
  { title: "Low Stock Items", value: formatInteger(stats.lowStockItems) },
];

const Inventory = () => {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);

  const loadInventory = async () => {
    try {
      const [productsResponse, statsResponse, categoriesResponse] = await Promise.all([
        productAPI.getAll(),
        productAPI.getInventoryStats(),
        productAPI.getCategories(),
      ]);

      const nextProducts = (productsResponse.data || []).map(mapProduct);

      setProducts(nextProducts);
      setStats(statsResponse.data || null);

      setCategories(categoriesResponse.data || []);
    } catch (error) {
      console.error("Failed to fetch inventory data", error);
      setProducts([]);
      setStats(null);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const filtered = useMemo(() => {
    return products.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase());
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Low Stock" && item.status === "Low") ||
        (activeTab === "Out of Stock" && item.status === "Critical");
      return matchesSearch && matchesTab;
    });
  }, [products, search, activeTab]);

  const inventoryCards = stats ? buildInventoryCards(stats) : [];

  const resolveCategory = async (categoryName) => {
    const normalizedCategory = categoryName.trim();

    if (!normalizedCategory) {
      throw new Error("Category is required.");
    }

    const existingCategory = categories.find(
      (category) => category.name?.toLowerCase() === normalizedCategory.toLowerCase()
    );

    if (existingCategory) {
      return existingCategory;
    }

    const response = await productAPI.createCategory({ name: normalizedCategory });
    const createdCategory = response.data;
    setCategories((currentCategories) => [...currentCategories, createdCategory]);
    return createdCategory;
  };

  const handleSave = async (values) => {
    try {
      const category = await resolveCategory(values.category);

      await productAPI.create({
        name: values.name,
        sku: values.sku,
        category,
        hsn: values.hsn,
        cost: toNumber(values.cost),
        price: toNumber(values.price),
        stock: Math.max(0, Math.trunc(toNumber(values.stock))),
      });

      toast.success("Product saved successfully");
      await loadInventory();
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Failed to save product.";
      toast.error(message);
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      {inventoryCards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {inventoryCards.map((stat) => (
            <StatCard key={stat.title} title={stat.title} value={stat.value} />
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tab
                    ? "bg-primary text-white shadow-soft"
                    : "bg-slate-100 text-text-muted"
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product or SKU"
            />
            <Button onClick={() => setIsModalOpen(true)}>
              <PackagePlus size={16} />
              Add Product
            </Button>
          </div>
        </div>

        <div className="mt-5">
          <InventoryTable data={filtered} />
        </div>
      </Card>

      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
};

export default Inventory;
