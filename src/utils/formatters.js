export const toNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  if (typeof value === "number") {
    return value;
  }

  const normalized = String(value).replace(/[^0-9.-]/g, "");

  if (!normalized) {
    return 0;
  }

  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const formatCurrency = (value) => `₹${toNumber(value).toLocaleString("en-IN")}`;

export const formatInteger = (value) => toNumber(value).toLocaleString("en-IN");

export const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(typeof value === "string" ? `${value}T00:00:00` : value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};