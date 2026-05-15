import Card from "../ui/Card";
import Button from "../ui/Button";
import { Printer } from "lucide-react";

const InvoicePreview = ({
  details,
  items,
  customers = [],
  selectedCustomerId = "",
  onCustomerSelect,
  onDetailsChange,
  onCheckout,
  onPrint,
  submitting,
}) => {
  const subTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const gstTotal = items.reduce(
    (sum, item) => sum + (item.price * item.qty * item.gst) / 100,
    0
  );
  const grandTotal = subTotal + gstTotal;

  return (
    <Card className="h-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text-main">Tax Invoice</h3>
          <p className="text-xs text-text-muted">GST Invoice Preview</p>
        </div>
        <div className="rounded-xl border border-card-border px-3 py-2 text-xs text-text-muted">
          {details.invoiceNo || "NEW"}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-card-border bg-slate-50 p-4 text-xs text-text-muted">
        {customers.length > 0 && (
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">Select Customer</label>
            <select
              value={selectedCustomerId}
              onChange={(event) => {
                const customer = customers.find((entry) => String(entry.id) === event.target.value);
                if (customer && onCustomerSelect) {
                  onCustomerSelect(customer);
                }
              }}
              className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
            >
              <option value="">Walk-in / New Customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">Customer Name</label>
            <input
              value={details.customer}
              onChange={(event) => onDetailsChange?.("customer", event.target.value)}
              className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
              placeholder="Customer name"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">Phone</label>
            <input
              value={details.phone}
              onChange={(event) => onDetailsChange?.("phone", event.target.value)}
              className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
              placeholder="Phone number"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">GSTIN</label>
            <input
              value={details.gstin}
              onChange={(event) => onDetailsChange?.("gstin", event.target.value)}
              className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
              placeholder="GSTIN"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">Payment Mode</label>
            <select
              value={details.paymentMode}
              onChange={(event) => onDetailsChange?.("paymentMode", event.target.value)}
              className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">Email</label>
          <input
            value={details.email || ""}
            onChange={(event) => onDetailsChange?.("email", event.target.value)}
            className="w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
            placeholder="Email address"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">Address</label>
          <textarea
            value={details.address || ""}
            onChange={(event) => onDetailsChange?.("address", event.target.value)}
            className="min-h-20 w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none"
            placeholder="Billing address"
          />
        </div>
        <div className="flex items-center justify-between">
          <span>Date</span>
          <span className="text-text-main">{details.date}</span>
        </div>
      </div>

      <div className="mt-4 max-h-52 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {items.length === 0 ? (
          <p className="text-xs text-text-muted text-center py-6">
            Add products to cart to see items here
          </p>
        ) : (
          items.map((item, index) => (
            <div
              key={item.id ?? `${item.name || "item"}-${index}`}
              className="flex items-start justify-between border-b border-card-border pb-3 text-sm"
            >
              <div>
                <p className="font-medium text-text-main">{item.name}</p>
                <p className="text-xs text-text-muted">
                  {item.qty} x ₹{item.price.toLocaleString("en-IN")}
                </p>
              </div>
              <p className="font-semibold text-text-main">
                ₹{(item.qty * item.price).toLocaleString("en-IN")}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 space-y-2 border-t border-card-border pt-4 text-sm">
        <div className="flex items-center justify-between text-text-muted">
          <span>Sub Total</span>
          <span className="text-text-main">
            ₹{subTotal.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex items-center justify-between text-text-muted">
          <span>GST</span>
          <span className="text-text-main">
            ₹{gstTotal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="flex items-center justify-between text-base font-semibold">
          <span>Grand Total</span>
          <span>₹{grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-card-border bg-slate-50 p-4 text-xs text-text-muted">
        <div className="flex items-center justify-between">
          <span>Payment Mode</span>
          <span className="text-text-main">{details.paymentMode}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span>QR Code</span>
          <div className="h-16 w-16 rounded-lg border border-card-border bg-white" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Button
          variant="outline"
          onClick={onPrint}
          disabled={submitting || items.length === 0}
        >
          <Printer size={14} />
          Print
        </Button>
        <Button variant="ghost" disabled={submitting || items.length === 0}>
          Clear Cart
        </Button>
        <Button
          variant="success"
          onClick={onCheckout}
          disabled={submitting || items.length === 0}
        >
          {submitting ? "Processing..." : "Checkout"}
        </Button>
      </div>
    </Card>
  );
};

export default InvoicePreview;
