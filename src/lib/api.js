import axios from "axios";

const BASE_URL = "https://spring-boot-erp-production-3c93.up.railway.app/";

export const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getCurrentUserId() {
  const raw = sessionStorage.getItem("erp_user_id");
  return raw ? parseInt(raw, 10) : 1;
}

export function setAuthCredentials(username, password, userId = null) {
  if (!username || !password) {
    delete client.defaults.headers.common["Authorization"];
    sessionStorage.removeItem("erp_auth");
    sessionStorage.removeItem("erp_user_id");
    return;
  }
  const token = btoa(`${username}:${password}`);
  client.defaults.headers.common["Authorization"] = `Basic ${token}`;
  sessionStorage.setItem("erp_auth", JSON.stringify({ username, password }));

  if (userId) {
    sessionStorage.setItem("erp_user_id", userId);
  }
}

export function loadStoredCredentials() {
  const raw = sessionStorage.getItem("erp_auth");
  if (!raw) return null;
  try {
    const { username, password } = JSON.parse(raw);
    const userId = sessionStorage.getItem("erp_user_id");
    setAuthCredentials(username, password, userId);
    return { username, password, userId };
  } catch {
    return null;
  }
}

export function clearAuthCredentials() {
  setAuthCredentials(null, null);
}

/** Verifies credentials and fetches the currently logged-in user's profile/ID */
export async function verifyCredentials() {
  const { data } = await client.get("/req/users/me");
  if (data && data.id) {
    sessionStorage.setItem("erp_user_id", data.id);
  }
  return data;
}

// ---------------------------------------------------------------------------
// Auth / Users
// ---------------------------------------------------------------------------

export const authApi = {
  registerUser: ({ username, email, password }) =>
    client
      .post("/req/users/register", { username, email, password })
      .then((r) => r.data),
};

// ---------------------------------------------------------------------------
// Reports (تم التعديل لتمرير userId دائماً)
// ---------------------------------------------------------------------------

export const reportsApi = {
  daily: (date, userId = getCurrentUserId()) =>
    client
      .get("/req/reports/daily", { params: { date, userId } })
      .then((r) => r.data),

  monthly: (month, year, userId = getCurrentUserId()) =>
    client
      .get("/req/reports/monthly", { params: { month, year, userId } })
      .then((r) => r.data),

  yearly: (year, userId = getCurrentUserId()) =>
    client
      .get("/req/reports/yearly", { params: { year, userId } })
      .then((r) => r.data),
};

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

export const inventoryApi = {
  listProducts: (userId = getCurrentUserId()) =>
    client.get("/req/inventory/products", { params: { userId } }).then((r) => r.data),

  listOrders: (userId = getCurrentUserId()) =>
    client.get("/req/inventory/orders", { params: { userId } }).then((r) => r.data),

  createOrder: ({ prodId, quantity, customerPhone }, userId = getCurrentUserId()) =>
    client
      .post("/req/inventory/order", { prodId, quantity, customerPhone }, { params: { userId } })
      .then((r) => r.data),

  addStock: (prodId, quantity, userId = getCurrentUserId()) =>
    client
      .put("/req/inventory/add_stock", null, { params: { prodId, quantity, userId } })
      .then((r) => r.data),

  addProduct: ({ name, companyName, supplierName, price, costPrice, stockQuantity }, userId = getCurrentUserId()) =>
    client
      .post("/req/inventory/Adder", {
        name,
        companyName,
        supplierName,
        price,
        costPrice,
        stockQuantity,
      }, { params: { userId } })
      .then((r) => r.data),

  updateProduct: ({ id, name, companyName, supplierName, price, costPrice, stockQuantity }, userId = getCurrentUserId()) =>
    client
      .put("/req/inventory/prodUpdate", {
        id,
        name,
        companyName,
        supplierName,
        price,
        costPrice,
        stockQuantity,
      }, { params: { userId } })
      .then((r) => r.data),

  deleteProduct: (id, userId = getCurrentUserId()) =>
    client.delete(`/req/inventory/deleteProd/${id}`, { params: { userId } }).then((r) => r.data),
};

export function getErrorMessage(error) {
  if (error?.response) {
    const { status, data } = error.response;
    if (status === 401) return "Invalid username or password.";
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error && typeof data.error === "string") return data.error;
    if (data && typeof data === "object") {
      const fieldErrors = Object.values(data).filter((v) => typeof v === "string");
      if (fieldErrors.length) return fieldErrors.join(" ");
    }
    return `Request failed (${status}).`;
  }
  if (error?.request) return "No response from server. Is the API reachable?";
  return error?.message || "Something went wrong.";
}