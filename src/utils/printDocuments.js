import { formatDate } from "./formatters";

const PAPER_SIZES = {
  "55mm": { pageSize: "55mm auto", width: "55mm", fontSize: 9, padding: 4 },
  "80mm": { pageSize: "80mm auto", width: "80mm", fontSize: 11, padding: 6 },
  A5: { pageSize: "A5 portrait", width: "148mm", fontSize: 11, padding: 8 },
  A4: { pageSize: "A4 portrait", width: "210mm", fontSize: 12, padding: 10 },
};

const PAPER_ORDER = ["55mm", "80mm", "A5", "A4"];

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const toNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  if (typeof value === "number") {
    return value;
  }

  const normalized = String(value).replace(/[^0-9.-]/g, "");
  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const formatMoney = (value, fractionDigits = 2) =>
  `₹ ${toNumber(value).toLocaleString("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;

const formatCount = (value) => toNumber(value).toLocaleString("en-IN");

const getPaper = (format) => PAPER_SIZES[format] || PAPER_SIZES.A5;

const getUserProfile = () => {
  try {
    const rawUser = localStorage.getItem("user");
    const user = rawUser ? JSON.parse(rawUser) : {};
    return {
      companyName: user.companyName || user.name || "ElectroShop",
      companyTagline: user.role || "Management System",
      companyEmail: user.email || "support@electroshop.com",
      companyPhone: user.phone || "+91 98765 43210",
      gstin: user.gstin || "37ABTFA6494N1ZD",
      address: user.address || "Main Road, Tirupati, Andhra Pradesh",
    };
  } catch {
    return {
      companyName: "ElectroShop",
      companyTagline: "Management System",
      companyEmail: "support@electroshop.com",
      companyPhone: "+91 98765 43210",
      gstin: "37ABTFA6494N1ZD",
      address: "Main Road, Tirupati, Andhra Pradesh",
    };
  }
};

const twoDigitWords = (value) => {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (value < 20) {
    return ones[value];
  }

  const tenValue = Math.floor(value / 10);
  const oneValue = value % 10;
  return `${tens[tenValue]}${oneValue ? ` ${ones[oneValue]}` : ""}`.trim();
};

const numberToIndianWords = (amount) => {
  const value = Math.round(toNumber(amount));

  if (value === 0) {
    return "Zero Rupees Only";
  }

  const segments = [];
  const crore = Math.floor(value / 10000000);
  const lakh = Math.floor((value % 10000000) / 100000);
  const thousand = Math.floor((value % 100000) / 1000);
  const hundred = Math.floor((value % 1000) / 100);
  const rest = value % 100;

  if (crore) segments.push(`${twoDigitWords(crore)} Crore`);
  if (lakh) segments.push(`${twoDigitWords(lakh)} Lakh`);
  if (thousand) segments.push(`${twoDigitWords(thousand)} Thousand`);
  if (hundred) segments.push(`${twoDigitWords(hundred)} Hundred`);
  if (rest) segments.push(twoDigitWords(rest));

  return `${segments.join(" ").trim()} Rupees Only`;
};

const buildPrintShell = ({ title, format, body }) => {
  const paper = getPaper(format);
  const bodyWidth = paper.width;

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: ${paper.pageSize}; margin: 0; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; background: #fff; color: #111827; }
          body {
            width: ${bodyWidth};
            font-family: Arial, Helvetica, sans-serif;
            font-size: ${paper.fontSize}px;
            line-height: 1.4;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .sheet {
            width: 100%;
            min-height: 100vh;
            padding: ${paper.padding}mm;
          }
          .page {
            border: 1px solid #111827;
            padding: 10px;
          }
          .thermal .page {
            border: none;
            padding: 0;
          }
          .center { text-align: center; }
          .muted { color: #4b5563; }
          .small { font-size: 0.8em; }
          .bold { font-weight: 700; }
          .row { display: flex; justify-content: space-between; gap: 8px; }
          .stack { display: grid; gap: 4px; }
          .section { margin-top: 8px; }
          .divider { border-top: 1px solid #111827; margin: 8px 0; }
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
          .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .box { border: 1px solid #111827; padding: 6px; }
          .table { width: 100%; border-collapse: collapse; }
          .table th, .table td {
            border: 1px solid #111827;
            padding: 4px 5px;
            vertical-align: top;
          }
          .table th { text-align: left; font-size: 0.9em; }
          .nowrap { white-space: nowrap; }
          .right { text-align: right; }
          .qr { width: 78px; height: 78px; border: 1px solid #111827; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; }
          .signature { margin-top: 18px; display: flex; justify-content: space-between; gap: 20px; align-items: end; }
          .signature-line { width: 170px; border-top: 1px solid #111827; text-align: center; padding-top: 6px; }
          .thermal .meta-grid, .thermal .footer-grid { display: block; }
          .thermal .page .table th, .thermal .page .table td { padding: 3px 4px; font-size: 0.8em; }
          .thermal .compact-item { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #111827; }
          .thermal .compact-item:first-child { border-top: 0; padding-top: 0; margin-top: 0; }
          .thermal .summary-list { margin-top: 8px; }
          .thermal .signature { display: block; text-align: center; }
          .thermal .signature-line { margin: 0 auto; }
        </style>
      </head>
      <body class="${paper.width === "55mm" || paper.width === "80mm" ? "thermal" : ""}">
        <div class="sheet">
          <div class="page">
            ${body}
          </div>
        </div>
      </body>
    </html>
  `;
};

const commonHeader = (company, documentNo, documentDate, paymentMode = "-") => `
  <div class="center">
    <div class="bold" style="font-size: 1.2em;">Tax Invoice</div>
    <div class="small muted">(ORIGINAL FOR RECIPIENT)</div>
  </div>
  <div class="section grid-2 meta-grid" style="align-items: start;">
    <div>
      <div class="bold" style="font-size: 1.15em;">${escapeHtml(company.companyName)}</div>
      <div class="small">${escapeHtml(company.address)}</div>
      <div class="small">Phone: ${escapeHtml(company.companyPhone)}</div>
      <div class="small">Email: ${escapeHtml(company.companyEmail)}</div>
      <div class="small">GSTIN/UIN: ${escapeHtml(company.gstin)}</div>
    </div>
    <div class="box small">
      <div class="row"><span>Invoice No.</span><span class="bold nowrap">${escapeHtml(documentNo)}</span></div>
      <div class="row"><span>Date</span><span class="bold nowrap">${escapeHtml(documentDate)}</span></div>
      <div class="row"><span>Payment</span><span class="bold nowrap">${escapeHtml(paymentMode)}</span></div>
      <div class="row"><span>E-Way Bill No.</span><span class="bold nowrap">-</span></div>
      <div class="row"><span>Delivery Note</span><span class="bold nowrap">-</span></div>
      <div class="row"><span>Reference</span><span class="bold nowrap">-</span></div>
    </div>
  </div>
`;

const customerBlock = (bill) => `
  <div class="section grid-2 footer-grid">
    <div class="box">
      <div class="bold small">Buyer (Bill To)</div>
      <div class="small bold">${escapeHtml(bill.customer || "Walk-in Customer")}</div>
      <div class="small">${escapeHtml(bill.address || "-")}</div>
      <div class="small">Phone: ${escapeHtml(bill.phone || "-")}</div>
      <div class="small">GSTIN/UIN: ${escapeHtml(bill.gstin || "-")}</div>
    </div>
    <div class="box">
      <div class="row small"><span>Buyer Order No.</span><span class="bold">-</span></div>
      <div class="row small"><span>Dispatch Doc No.</span><span class="bold">-</span></div>
      <div class="row small"><span>Dispatched Through</span><span class="bold">-</span></div>
      <div class="row small"><span>Destination</span><span class="bold">${escapeHtml(bill.address || "-")}</span></div>
    </div>
  </div>
`;

const buildBillRows = (items, format, companyName, bill) => {
  const totalGst = items.reduce((sum, item) => sum + item.gstAmount, 0);
  const taxableValue = items.reduce((sum, item) => sum + item.taxableAmount, 0);
  const grandTotal = taxableValue + totalGst;
  const roundOff = Math.round(grandTotal) - grandTotal;

  const tableRows = items
    .map(
      (item, index) => `
        <tr>
          <td class="nowrap">${index + 1}</td>
          <td>
            <div class="bold">${escapeHtml(item.name)}</div>
            <div class="small muted">SKU: ${escapeHtml(item.sku || "-")}</div>
          </td>
          <td class="nowrap">${escapeHtml(item.hsn || "-")}</td>
          <td class="right nowrap">${formatCount(item.quantity)}</td>
          <td class="right nowrap">${formatMoney(item.rateWithTax)}</td>
          <td class="right nowrap">${formatMoney(item.baseRate)}</td>
          <td class="nowrap">NOS</td>
          <td class="right nowrap">0%</td>
          <td class="right nowrap">${formatMoney(item.lineTotal)}</td>
        </tr>
      `
    )
    .join("");

  const hsnSummary = Object.values(
    items.reduce((summary, item) => {
      const key = item.hsn || "-";
      if (!summary[key]) {
        summary[key] = {
          hsn: key,
          taxableValue: 0,
          cgst: 0,
          sgst: 0,
          total: 0,
        };
      }

      summary[key].taxableValue += item.taxableAmount;
      summary[key].cgst += item.gstAmount / 2;
      summary[key].sgst += item.gstAmount / 2;
      summary[key].total += item.lineTotal;
      return summary;
    }, {})
  );

  const printableTotal = format === "55mm" || format === "80mm"
    ? `
      <div class="section">
        <div class="row small"><span>Sub Total</span><span>${formatMoney(taxableValue)}</span></div>
        <div class="row small"><span>GST</span><span>${formatMoney(totalGst)}</span></div>
        <div class="row bold"><span>Grand Total</span><span>${formatMoney(grandTotal)}</span></div>
      </div>
    `
    : `
      <div class="section grid-2">
        <div>
          <div class="box">
            <div class="row small"><span>Taxable Value</span><span>${formatMoney(taxableValue)}</span></div>
            <div class="row small"><span>CGST</span><span>${formatMoney(totalGst / 2)}</span></div>
            <div class="row small"><span>SGST / UGST</span><span>${formatMoney(totalGst / 2)}</span></div>
            <div class="row small"><span>Round Off</span><span>${formatMoney(roundOff)}</span></div>
            <div class="divider"></div>
            <div class="row bold"><span>Grand Total</span><span>${formatMoney(grandTotal + roundOff)}</span></div>
          </div>
          <div class="section small bold">Amount in words: ${escapeHtml(numberToIndianWords(grandTotal + roundOff))}</div>
          <table class="table section small">
            <thead>
              <tr>
                <th class="nowrap">HSN/SAC</th>
                <th class="right nowrap">Taxable Value</th>
                <th class="right nowrap">CGST</th>
                <th class="right nowrap">SGST/UGST</th>
                <th class="right nowrap">Total Tax Amount</th>
              </tr>
            </thead>
            <tbody>
              ${hsnSummary
                .map(
                  (row) => `
                    <tr>
                      <td class="nowrap">${escapeHtml(row.hsn)}</td>
                      <td class="right nowrap">${formatMoney(row.taxableValue)}</td>
                      <td class="right nowrap">${formatMoney(row.cgst)}</td>
                      <td class="right nowrap">${formatMoney(row.sgst)}</td>
                      <td class="right nowrap">${formatMoney(row.cgst + row.sgst)}</td>
                    </tr>
                  `
                )
                .join("")}
              <tr>
                <td class="bold nowrap">Total</td>
                <td class="right nowrap bold">${formatMoney(taxableValue)}</td>
                <td class="right nowrap bold">${formatMoney(totalGst / 2)}</td>
                <td class="right nowrap bold">${formatMoney(totalGst / 2)}</td>
                <td class="right nowrap bold">${formatMoney(totalGst)}</td>
              </tr>
            </tbody>
          </table>
          <div class="section grid-2">
            <div class="box small">
              <div class="bold">Company's Bank Details</div>
              <div>A/c Holder's Name: ${escapeHtml(getUserProfile().companyName)}</div>
              <div>Bank Name: Canara Bank</div>
              <div>A/c No.: 125006773819</div>
              <div>Branch &amp; IFS Code: Tirupati &amp; CNRB0013171</div>
            </div>
            <div class="box small">
              <div class="row"><span>Total Invoice Value</span><span class="bold">${formatMoney(grandTotal + roundOff)}</span></div>
              <div class="row"><span>Round Off</span><span>${formatMoney(roundOff)}</span></div>
              <div class="divider"></div>
              <div class="row bold"><span>Net Amount</span><span>${formatMoney(grandTotal + roundOff)}</span></div>
            </div>
          </div>
        </div>
    `;

  const thermalRows = `
    <div class="section stack">
      <div class="box small">
        <div class="row"><span class="bold">Customer</span><span>${escapeHtml(bill.customer || "Walk-in Customer")}</span></div>
        <div class="row"><span>Phone</span><span>${escapeHtml(bill.phone || "-")}</span></div>
        <div class="row"><span>GSTIN</span><span>${escapeHtml(bill.gstin || "-")}</span></div>
      </div>
      ${items
        .map(
          (item, index) => `
            <div class="compact-item small">
              <div class="row"><span>${index + 1}. ${escapeHtml(item.name)}</span><span>${formatMoney(item.lineTotal)}</span></div>
              <div class="muted">Qty ${formatCount(item.quantity)} x ${formatMoney(item.baseRate)}</div>
              <div class="muted">HSN ${escapeHtml(item.hsn || "-")}</div>
            </div>
          `
        )
        .join("")}
    </div>
    <div class="section summary-list small">
      <div class="row"><span>Sub Total</span><span>${formatMoney(taxableValue)}</span></div>
      <div class="row"><span>GST</span><span>${formatMoney(totalGst)}</span></div>
      <div class="row bold"><span>Grand Total</span><span>${formatMoney(grandTotal + roundOff)}</span></div>
    </div>
    <div class="section divider"></div>
    <div class="small"><span class="bold">Amount in words:</span> ${escapeHtml(numberToIndianWords(grandTotal + roundOff))}</div>
    <div class="section small center muted">For ${escapeHtml(companyName)}</div>
  `;

  const aLayout = `
    <table class="table section">
      <thead>
        <tr>
          <th class="nowrap">S.No</th>
          <th>Description of Goods</th>
          <th class="nowrap">HSN/SAC</th>
          <th class="nowrap right">Quantity</th>
          <th class="nowrap right">Rate (Incl. of Tax)</th>
          <th class="nowrap right">Rate</th>
          <th class="nowrap">Per</th>
          <th class="nowrap right">Disc. %</th>
          <th class="nowrap right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>
    ${printableTotal}
  `;

  return format === "55mm" || format === "80mm" ? thermalRows : aLayout;
};

const billMeta = (bill, items) => {
  const normalizedItems = items.map((item) => {
    const quantity = toNumber(item.qty ?? item.quantity ?? 1);
    const baseRate = toNumber(item.price ?? item.unitPrice ?? 0);
    const gstRate = toNumber(item.gstRate ?? item.gst ?? 18);
    const taxableAmount = baseRate * quantity;
    const gstAmount = taxableAmount * (gstRate / 100);
    return {
      name: item.productName || item.name || item.product?.name || "Item",
      sku: item.product?.sku || item.sku || "",
      hsn: item.product?.hsn || item.hsn || "",
      quantity,
      baseRate,
      gstRate,
      taxableAmount,
      gstAmount,
      rateWithTax: baseRate * (1 + gstRate / 100),
      lineTotal: taxableAmount + gstAmount,
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.taxableAmount, 0);
  const gstTotal = normalizedItems.reduce((sum, item) => sum + item.gstAmount, 0);
  const total = subtotal + gstTotal;

  return {
    invoiceNo: bill.invoiceNo || bill.id || "NEW",
    documentDate: formatDate(bill.date || new Date()),
    customer: bill.customer || "Walk-in Customer",
    phone: bill.phone || "-",
    gstin: bill.gstin || "-",
    address: bill.address || "-",
    paymentMode: bill.paymentMode || "UPI",
    items: normalizedItems,
    subtotal,
    gstTotal,
    total,
  };
};

const purchaseMeta = (order) => ({
  orderId: order.orderId || order.id || "PO-NEW",
  documentDate: formatDate(order.date || new Date()),
  supplier: order.supplier?.name || order.supplier || "Supplier",
  phone: order.supplier?.phone || "-",
  address: order.supplier?.address || "-",
  email: order.supplier?.email || "-",
  amount: toNumber(order.amount || 0),
  status: order.status || "Pending",
  items: Array.isArray(order.items)
    ? order.items.map((item, index) => ({
        index: index + 1,
        name: item.product?.name || item.productName || item.name || "Product",
        sku: item.product?.sku || item.sku || "-",
        hsn: item.product?.hsn || item.hsn || "-",
        quantity: toNumber(item.quantity ?? item.qty ?? 1),
        unitPrice: toNumber(item.unitPrice ?? item.price ?? 0),
        lineTotal: toNumber(item.totalPrice ?? item.lineTotal ?? 0),
      }))
    : [],
});

const printHtml = (title, format, body) => {
  document
    .querySelectorAll('iframe[data-print-frame="true"]')
    .forEach((node) => node.remove());

  const frame = document.createElement("iframe");
  frame.dataset.printFrame = "true";
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  frame.style.visibility = "hidden";
  document.body.appendChild(frame);

  const cleanup = () => {
    try {
      frame.remove();
    } catch {
      // ignore cleanup failures
    }
  };

  const doc = frame.contentWindow?.document;
  if (!doc) {
    cleanup();
    return false;
  }

  doc.open();
  doc.write(buildPrintShell({ title, format, body }));
  doc.close();

  const triggerPrint = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } catch {
      cleanup();
      return;
    }
  };

  frame.contentWindow.onafterprint = cleanup;
  setTimeout(cleanup, 20000);
  setTimeout(triggerPrint, 250);
  return true;
};

export const paperSizeOptions = PAPER_ORDER.map((value) => ({
  value,
  label: value === "55mm" || value === "80mm" ? `${value}` : value,
}));

export const printBillDocument = ({ bill, items, format = "A4" }) => {
  const company = getUserProfile();
  const meta = billMeta(bill, items);
  const body = `
    ${commonHeader(company, meta.invoiceNo, meta.documentDate, meta.paymentMode)}
    ${customerBlock(meta)}
    ${buildBillRows(meta.items, format, company.companyName, meta)}
    <div class="section small center muted">This is a computer generated invoice</div>
    <div class="signature">
      <div class="small">Remarks: NET RATES</div>
      <div class="signature-line">
        <div class="small bold">Authorised Signatory</div>
      </div>
    </div>
  `;

  return printHtml(`Invoice ${meta.invoiceNo}`, format, body);
};

const buildPurchaseRows = (meta, format) => {
  const purchaseItems = meta.items.length
    ? meta.items
    : [
        {
          index: 1,
          name: "Purchase Order",
          sku: "-",
          hsn: "-",
          quantity: toNumber(meta.amount || 0),
          unitPrice: toNumber(meta.amount || 0),
          lineTotal: toNumber(meta.amount || 0),
        },
      ];

  const thermalRows = `
    <div class="section box small">
      <div class="row"><span class="bold">Supplier</span><span>${escapeHtml(meta.supplier)}</span></div>
      <div class="row"><span>Phone</span><span>${escapeHtml(meta.phone)}</span></div>
      <div class="row"><span>Email</span><span>${escapeHtml(meta.email)}</span></div>
      <div class="row"><span>Status</span><span>${escapeHtml(meta.status)}</span></div>
    </div>
    <div class="section stack">
      ${purchaseItems
        .map(
          (item, index) => `
            <div class="compact-item small">
              <div class="row"><span>${index + 1}. ${escapeHtml(item.name)}</span><span>${formatMoney(item.lineTotal || item.unitPrice * item.quantity)}</span></div>
              <div class="muted">Qty ${formatCount(item.quantity)} x ${formatMoney(item.unitPrice)}</div>
              <div class="muted">HSN ${escapeHtml(item.hsn || "-")} | SKU ${escapeHtml(item.sku || "-")}</div>
            </div>
          `
        )
        .join("")}
    </div>
    <div class="section summary-list small">
      <div class="row"><span>Items</span><span>${formatCount(meta.items.length || purchaseItems.length)}</span></div>
      <div class="row"><span>Amount</span><span>${formatMoney(meta.amount)}</span></div>
      <div class="row bold"><span>Reference</span><span>${escapeHtml(meta.orderId)}</span></div>
    </div>
    <div class="section small center muted">For ${escapeHtml(getUserProfile().companyName)}</div>
  `;

  const tableRows = purchaseItems
    .map(
      (item, index) => `
        <tr>
          <td class="nowrap">${index + 1}</td>
          <td>
            <div class="bold">${escapeHtml(item.name)}</div>
            <div class="small muted">SKU: ${escapeHtml(item.sku)}</div>
          </td>
          <td class="nowrap">${escapeHtml(item.hsn)}</td>
          <td class="right nowrap">${formatCount(item.quantity)}</td>
          <td class="right nowrap">${formatMoney(item.unitPrice)}</td>
          <td class="right nowrap">${formatMoney(item.lineTotal || item.unitPrice * item.quantity)}</td>
        </tr>
      `
    )
    .join("");

  const aLayout = `
    <div class="section grid-2">
      <div class="box small">
        <div class="bold small">Supplier</div>
        <div class="small bold">${escapeHtml(meta.supplier)}</div>
        <div class="small">${escapeHtml(meta.address)}</div>
        <div class="small">Phone: ${escapeHtml(meta.phone)}</div>
        <div class="small">Email: ${escapeHtml(meta.email)}</div>
      </div>
      <div class="box small">
        <div class="row small"><span>Status</span><span class="bold">${escapeHtml(meta.status)}</span></div>
        <div class="row small"><span>Items</span><span class="bold">${formatCount(meta.items.length)}</span></div>
        <div class="row small"><span>Amount</span><span class="bold">${formatMoney(meta.amount)}</span></div>
        <div class="row small"><span>Reference</span><span class="bold">${escapeHtml(meta.orderId)}</span></div>
      </div>
    </div>
    <table class="table section">
      <thead>
        <tr>
          <th class="nowrap">S.No</th>
          <th>Item Description</th>
          <th class="nowrap">HSN Code</th>
          <th class="nowrap right">Qty</th>
          <th class="nowrap right">Unit Price</th>
          <th class="nowrap right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>
    <div class="section grid-2">
      <div class="box small">
        <div class="row"><span>Grand Total</span><span class="bold">${formatMoney(meta.amount)}</span></div>
        <div class="row"><span>Total Items</span><span>${formatCount(meta.items.length)}</span></div>
      </div>
      <div class="box small center">
        <div class="bold">For ${escapeHtml(getUserProfile().companyName)}</div>
        <div class="small muted">Authorised Signatory</div>
      </div>
    </div>
  `;

  return format === "55mm" || format === "80mm" ? thermalRows : aLayout;
};

export const printPurchaseDocument = ({ order, format = "A4" }) => {
  const company = getUserProfile();
  const meta = purchaseMeta(order);
  const body = `
    ${commonHeader(company, meta.orderId, meta.documentDate, "Credit")}
    ${buildPurchaseRows(meta, format)}
  `;

  return printHtml(`Purchase Order ${meta.orderId}`, format, body);
};
