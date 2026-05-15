import { useState, useEffect } from "react";
import { Printer, X, Plus, Minus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import InvoicePreview from "../../components/invoice/InvoicePreview";
import { customerAPI, productAPI, billAPI } from "../../services/api";
import { paperSizeOptions, printBillDocument } from "../../utils/printDocuments";

const emptyInvoiceDetails = {
  invoiceNo: "",
  date: new Date().toISOString().slice(0, 10),
  customer: "",
  phone: "",
  address: "",
  gstin: "",
  email: "",
  paymentMode: "UPI",
};

const Billing = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);
  const [details, setDetails] = useState(emptyInvoiceDetails);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [printFormat, setPrintFormat] = useState("A4");
  const token = localStorage.getItem("token");

  // Fetch products on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        if (!token) {
          setProducts([]);
          setCustomers([]);
          setCart([]);
          return;
        }
        const [productsResponse, customersResponse] = await Promise.all([
          productAPI.getAll(),
          customerAPI.getAll(),
        ]);
        setProducts(productsResponse.data || []);
        setCustomers(customersResponse.data || []);
      } catch (err) {
        console.warn("Products API failed:", err.message);
        setProducts([]);
        setCustomers([]);
        setCart([]);
      }
    };
    fetchProducts();
  }, [token]);

  // Add product to cart
  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          qty: 1,
          gst: 18,
          product,
        },
      ]);
    }
  };

  // Update quantity
  const updateQty = (id, qty) => {
    if (qty <= 0) {
      removeFromCart(id);
    } else {
      setCart(
        cart.map((item) => (item.id === id ? { ...item, qty } : item))
      );
    }
  };

  // Remove from cart
  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Filtered products by search
  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // Handle checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      setMessage("Cart is empty");
      return;
    }

    if (!token) {
      setMessage("Please login to checkout");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      // Build bill payload
      const billItems = cart.map((item) => ({
        product: { id: item.id },
        productName: item.name,
        quantity: item.qty,
        price: item.price,
        gstRate: item.gst,
      }));

      const customerPayload = selectedCustomerId
        ? { id: Number(selectedCustomerId) }
        : {
            name: details.customer,
            phone: details.phone,
            gstin: details.gstin,
            address: details.address,
            email: details.email,
          };

      const billData = {
        paymentMode: details.paymentMode || "UPI",
        customer: customerPayload,
        items: billItems,
      };

      await billAPI.create(billData);
      setMessage("Bill created successfully!");
      setCart([]);
      setTimeout(() => {
        setMessage("");
        navigate("/bill-history");
      }, 1500);
    } catch (err) {
      setMessage("Checkout failed: " + (err.response?.data?.message || err.message));
      console.error("Checkout error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    if (cart.length === 0) {
      return;
    }

    printBillDocument({
      bill: details,
      items: cart,
      format: printFormat,
    });
  };

  return (
    <div className="space-y-4">
      {message && (
        <Card className="border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          {message}
        </Card>
      )}
      
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* Product Search */}
          {products.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 text-base font-semibold text-text-main">
                Search Products
              </h3>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product for billing"
              />
              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {filtered.length === 0 ? (
                  <p className="text-xs text-text-muted">No products found</p>
                ) : (
                  filtered.map((p, index) => (
                    <div
                      key={p.id ?? `${p.name || "product"}-${index}`}
                      className="flex items-center justify-between rounded border border-card-border p-2"
                    >
                      <div className="text-sm">
                        <p className="font-medium text-text-main">{p.name}</p>
                        <p className="text-xs text-text-muted">
                          ₹{parseFloat(p.price).toLocaleString("en-IN")} • Stock:{p.stock}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => addToCart(p)}
                        disabled={p.stock === 0}
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {/* Billing Cart */}
          <Card className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-text-main">
                  Billing Cart
                </h3>
                <p className="text-xs text-text-muted">
                  {cart.length} items • Manage quantities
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
                <Button variant="ghost" onClick={handlePrint} disabled={cart.length === 0}>
                  <Printer size={16} />
                  Print Invoice
                </Button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-card-border bg-slate-50 p-6 text-center text-sm text-text-muted">
                Cart is empty. Search and add products above.
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-left text-xs font-semibold text-text-muted">
                    <tr>
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Qty</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item, index) => (
                      <tr key={item.id ?? `${item.name || "item"}-${index}`} className="border-t border-card-border">
                        <td className="py-4 font-medium text-text-main">
                          {item.name}
                        </td>
                        <td className="py-4 text-text-muted">
                          ₹{item.price.toLocaleString("en-IN")}
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="p-1 hover:bg-slate-100 rounded"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="p-1 hover:bg-slate-100 rounded"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="py-4 font-semibold text-text-main">
                          ₹{(item.price * item.qty).toLocaleString("en-IN")}
                        </td>
                        <td className="py-4">
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Cart Summary */}
          {cart.length > 0 && (
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-text-main">
                    Cart Summary
                  </h3>
                  <p className="text-xs text-text-muted">GST inclusive totals</p>
                </div>
                <div className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-600">
                  {cart.length} Items
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Subtotal:</span>
                  <span className="font-medium text-text-main">
                    ₹
                    {cart
                      .reduce((sum, item) => sum + item.price * item.qty, 0)
                      .toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">GST (18%):</span>
                  <span className="font-medium text-text-main">
                    ₹
                    {(
                      cart.reduce((sum, item) => sum + item.price * item.qty, 0) * 0.18
                    ).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Invoice Preview */}
        <InvoicePreview
          details={details}
          customers={customers}
          selectedCustomerId={selectedCustomerId}
          onCustomerSelect={(customer) => {
            setSelectedCustomerId(String(customer.id));
            setDetails({
              ...details,
              customer: customer.name || "Walk-in Customer",
              phone: customer.phone || "",
              gstin: customer.gstin || "",
              address: customer.address || "",
              email: customer.email || "",
            });
          }}
          onDetailsChange={(field, value) => {
            setDetails((prev) => ({ ...prev, [field]: value }));
            if (selectedCustomerId) {
              setSelectedCustomerId("");
            }
          }}
          items={cart}
          onCheckout={handleCheckout}
          onPrint={handlePrint}
          submitting={submitting}
        />
      </div>
    </div>
  );
};

export default Billing;
