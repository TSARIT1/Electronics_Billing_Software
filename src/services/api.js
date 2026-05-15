import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Attach JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API
export const authAPI = {
  login: (credentials) => apiClient.post("/auth/login", credentials),
  register: (credentials) => apiClient.post("/auth/register", credentials),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiClient.get("/dashboard/stats"),
  getSalesOverview: () => apiClient.get("/dashboard/sales-overview"),
};

// Products / Inventory API
export const productAPI = {
  getAll: () => apiClient.get("/products"),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post("/products", data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  delete: (id) => apiClient.delete(`/products/${id}`),
  getInventoryStats: () => apiClient.get("/products/inventory-stats"),
  getLowStock: () => apiClient.get("/products/low-stock"),
  getCategories: () => apiClient.get("/products/categories"),
  createCategory: (data) => apiClient.post("/products/categories", data),
};

// Customer / Supplier API
export const customerAPI = {
  getAll: () => apiClient.get("/customers"),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post("/customers", data),
};

export const supplierAPI = {
  getAll: () => apiClient.get("/suppliers"),
  getById: (id) => apiClient.get(`/suppliers/${id}`),
  create: (data) => apiClient.post("/suppliers", data),
};

// Billing API
export const billAPI = {
  getAll: () => apiClient.get("/bills"),
  getById: (id) => apiClient.get(`/bills/${id}`),
  create: (data) => apiClient.post("/bills", data),
  getStats: () => apiClient.get("/bills/stats"),
};

// Purchase Orders API
export const purchaseAPI = {
  getAll: () => apiClient.get("/purchases"),
  getById: (id) => apiClient.get(`/purchases/${id}`),
  create: (data) => apiClient.post("/purchases", data),
  delete: (id) => apiClient.delete(`/purchases/${id}`),
  getStats: () => apiClient.get("/purchases/stats"),
};

// Reports API
export const reportAPI = {
  getStats: () => apiClient.get("/reports/stats"),
};

