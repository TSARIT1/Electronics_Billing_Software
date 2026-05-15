import { useCallback, useEffect, useMemo, useState } from "react";
import { PackageCheck, PackageSearch, ShoppingBag } from "lucide-react";
import StatCard from "../../components/cards/StatCard";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PurchaseTable from "../../components/tables/PurchaseTable";
import { productAPI, purchaseAPI, supplierAPI } from "../../services/api";
import {
  formatCurrency,
  formatDate,
  formatInteger,
  toNumber,
} from "../../utils/formatters";
import { paperSizeOptions, printPurchaseDocument } from "../../utils/printDocuments";

const icons = [ShoppingBag, PackageCheck, PackageSearch];

const todayLocal = () => new Date().toISOString().slice(0, 10);

const emptyLineItem = () => ({
  productId: "",
  productName: "",
  quantity: 1,
  unitPrice: "",
});

const emptySupplierDetails = () => ({
  supplierId: "",
  supplierName: "",
  supplierEmail: "",
  supplierPhone: "",
  supplierAddress: "",
});

const mapPurchaseOrder = (order) => ({
  recordId: order.id,
  id: order.orderId ?? order.id ?? "",
  supplierId: order.supplier?.id ?? null,
  supplier: order.supplier?.name ?? order.supplier ?? "Unknown Supplier",
  date: formatDate(order.date),
  items: toNumber(order.totalItems),
  amount: formatCurrency(order.amount),
  status: order.status ?? "Pending",
});

const buildPurchaseCards = (stats) => [
  { title: "Total Orders", value: formatInteger(stats.totalOrders) },
  { title: "Delivered Value", value: formatCurrency(stats.deliveredValue) },
  {
    title: "Pending/Processing",
    value: formatInteger(stats.pendingOrders),
  },
];

const Purchase = () => {
  const [orders, setOrders] = useState([]);
  const [rawOrders, setRawOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stats, setStats] = useState(null);
  const [printFormat, setPrintFormat] = useState("A4");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createForm, setCreateForm] = useState({
    ...emptySupplierDetails(),
    orderId: "",
    date: todayLocal(),
    status: "Pending",
    items: [emptyLineItem()],
  });

  const loadPurchases = useCallback(async () => {
    try {
      const [ordersResponse, statsResponse, productsResponse, suppliersResponse] = await Promise.all([
        purchaseAPI.getAll(),
        purchaseAPI.getStats(),
        productAPI.getAll(),
        supplierAPI.getAll(),
      ]);

      const fetchedOrders = ordersResponse.data || [];
      setRawOrders(fetchedOrders);
      setOrders(fetchedOrders.map(mapPurchaseOrder));
      setStats(statsResponse.data || null);
      setProducts(productsResponse.data || []);
      setSuppliers(suppliersResponse.data || []);
    } catch (error) {
      console.error("Failed to fetch purchase data", error);
      setRawOrders([]);
      setOrders([]);
      setStats(null);
      setProducts([]);
      setSuppliers([]);
    }
  }, []);

  useEffect(() => {
    loadPurchases();
  }, [loadPurchases]);

  const supplierOptions = useMemo(() => {
    if (suppliers.length > 0) {
      return suppliers;
    }

    const map = new Map();
    rawOrders.forEach((order) => {
      const id = order?.supplier?.id;
      const name = order?.supplier?.name;
      if (id && name && !map.has(id)) {
        map.set(id, { id, name });
      }
    });
    return Array.from(map.values());
  }, [rawOrders, suppliers]);

  const handlePrintOrder = async (orderRow) => {
    try {
      if (!orderRow.recordId) {
        printPurchaseDocument({ order: orderRow, format: printFormat });
        return;
      }

      const response = await purchaseAPI.getById(orderRow.recordId);
      printPurchaseDocument({ order: response.data, format: printFormat });
    } catch (error) {
      console.error("Failed to print purchase order", error);
      printPurchaseDocument({ order: orderRow, format: printFormat });
    }
  };

  const updateCreateForm = (field, value) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSupplierSelection = (supplierId) => {
    const selectedSupplier = suppliers.find((supplier) => String(supplier.id) === String(supplierId));
    setCreateForm((prev) => ({
      ...prev,
      supplierId,
      supplierName: selectedSupplier?.name ?? prev.supplierName,
      supplierEmail: selectedSupplier?.email ?? prev.supplierEmail,
      supplierPhone: selectedSupplier?.phone ?? prev.supplierPhone,
      supplierAddress: selectedSupplier?.address ?? prev.supplierAddress,
    }));
  };

  const updateItem = (index, field, value) => {
    setCreateForm((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };

      if (field === "productId") {
        const selectedProduct = products.find(
          (product) => String(product.id) === String(value)
        );
        if (selectedProduct) {
          items[index].productName = selectedProduct.name;
        }
        if (selectedProduct && !items[index].unitPrice) {
          items[index].unitPrice = String(selectedProduct.cost ?? selectedProduct.price ?? 0);
        }
      }

      return { ...prev, items };
    });
  };

  const addItemRow = () => {
    setCreateForm((prev) => ({ ...prev, items: [...prev.items, emptyLineItem()] }));
  };

  const removeItemRow = (index) => {
    setCreateForm((prev) => {
      const items = prev.items.filter((_, itemIndex) => itemIndex !== index);
      return { ...prev, items: items.length ? items : [emptyLineItem()] };
    });
  };

  const resetCreateForm = () => {
    setCreateForm({
      ...emptySupplierDetails(),
      orderId: "",
      date: todayLocal(),
      status: "Pending",
      items: [emptyLineItem()],
    });
    setCreateError("");
  };

  const handleCreatePurchaseOrder = async () => {
    setCreateError("");

    if (!createForm.supplierName.trim()) {
      setCreateError("Enter a supplier name");
      return;
    }

    const normalizedItems = createForm.items
      .filter((item) => item.productId)
      .map((item) => {
        const quantity = Math.max(1, Number(item.quantity) || 1);
        const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
        return {
          product: { id: Number(item.productId) },
          productName: item.productName?.trim() || undefined,
          quantity,
          unitPrice,
          totalPrice: quantity * unitPrice,
        };
      });

    if (!normalizedItems.length) {
      setCreateError("Add at least one product item");
      return;
    }

    const totalItems = normalizedItems.reduce((sum, item) => sum + item.quantity, 0);
    const amount = normalizedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const payload = {
      orderId: createForm.orderId?.trim() || undefined,
      supplier: {
        ...(createForm.supplierId ? { id: Number(createForm.supplierId) } : {}),
        name: createForm.supplierName.trim(),
        email: createForm.supplierEmail.trim() || undefined,
        phone: createForm.supplierPhone.trim() || undefined,
        address: createForm.supplierAddress.trim() || undefined,
      },
      date: createForm.date || todayLocal(),
      status: createForm.status,
      totalItems,
      amount,
      items: normalizedItems,
    };

    setCreateSubmitting(true);
    try {
      await purchaseAPI.create(payload);
      setShowCreateForm(false);
      resetCreateForm();
      await loadPurchases();
    } catch (error) {
      setCreateError(error.response?.data?.message || "Failed to create purchase order");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const purchaseCards = stats ? buildPurchaseCards(stats) : [];

  return (
    <div className="space-y-6">
      {purchaseCards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {purchaseCards.map((stat, index) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={icons[index]}
              accent={index === 1 ? "success" : "primary"}
            />
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-text-main">
              Purchase Orders
            </h3>
            <p className="text-xs text-text-muted">
              Supplier order management
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
            <Button onClick={() => setShowCreateForm((prev) => !prev)}>
              {showCreateForm ? "Close" : "+ Create Purchase Order"}
            </Button>
          </div>
        </div>

        {showCreateForm && (
          <div className="mt-5 rounded-xl border border-card-border bg-slate-50 p-4">
            <h4 className="text-sm font-semibold text-text-main">Create Purchase Order</h4>
            <p className="mt-1 text-xs text-text-muted">
              Select supplier, add products, then save.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Supplier</label>
                <select
                  value={createForm.supplierId}
                  onChange={(event) => updateSupplierSelection(event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                >
                  <option value="">Custom / New Supplier</option>
                  {supplierOptions.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Order ID</label>
                <input
                  type="text"
                  value={createForm.orderId}
                  onChange={(event) => updateCreateForm("orderId", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                  placeholder="Optional order reference"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Date</label>
                <input
                  type="date"
                  value={createForm.date}
                  onChange={(event) => updateCreateForm("date", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Status</label>
                <select
                  value={createForm.status}
                  onChange={(event) => updateCreateForm("status", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Supplier Name</label>
                <input
                  type="text"
                  value={createForm.supplierName}
                  onChange={(event) => updateCreateForm("supplierName", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                  placeholder="Supplier name"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Supplier Email</label>
                <input
                  type="email"
                  value={createForm.supplierEmail}
                  onChange={(event) => updateCreateForm("supplierEmail", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                  placeholder="supplier@email.com"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Supplier Phone</label>
                <input
                  type="text"
                  value={createForm.supplierPhone}
                  onChange={(event) => updateCreateForm("supplierPhone", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                  placeholder="Phone number"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">Supplier Address</label>
                <input
                  type="text"
                  value={createForm.supplierAddress}
                  onChange={(event) => updateCreateForm("supplierAddress", event.target.value)}
                  className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                  placeholder="Supplier address"
                />
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {createForm.items.map((item, index) => (
                <div
                  key={`item-row-${index}`}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-card-border bg-white p-3 md:grid-cols-[3fr_1fr_1fr_auto]"
                >
                  <div className="space-y-2">
                    <select
                      value={item.productId}
                      onChange={(event) => updateItem(index, "productId", event.target.value)}
                      className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                    >
                      <option value="">Select product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={item.productName}
                      onChange={(event) => updateItem(index, "productName", event.target.value)}
                      className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                      placeholder="Editable product name"
                    />
                  </div>

                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => updateItem(index, "quantity", event.target.value)}
                    className="rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                    placeholder="Qty"
                  />

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(event) => updateItem(index, "unitPrice", event.target.value)}
                    className="rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
                    placeholder="Unit Price"
                  />

                  <Button
                    variant="ghost"
                    onClick={() => removeItemRow(index)}
                    className="h-[42px]"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={addItemRow}>
                + Add Item
              </Button>
              <Button variant="ghost" onClick={resetCreateForm}>
                Reset
              </Button>
              <Button onClick={handleCreatePurchaseOrder} disabled={createSubmitting}>
                {createSubmitting ? "Creating..." : "Create Purchase Order"}
              </Button>
            </div>

            {createError && (
              <p className="mt-3 text-xs font-medium text-danger">{createError}</p>
            )}

            {supplierOptions.length === 0 && (
              <p className="mt-3 text-xs text-text-muted">
                Supplier list is empty. Ensure seeded purchase data/suppliers are available.
              </p>
            )}
          </div>
        )}

        <div className="mt-5">
          <PurchaseTable data={orders} onPrint={handlePrintOrder} />
        </div>
      </Card>
    </div>
  );
};

export default Purchase;
