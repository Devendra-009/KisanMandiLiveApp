import axios from "axios";

const base = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const api = axios.create({
  baseURL: base,
  withCredentials: true,
  headers: { Accept: "application/json" },
  timeout: 20000,
});

// Sessions live in an HTTP-only cookie, not localStorage, so injected scripts
// cannot read a reusable login token. The server verifies unsafe request origins.
export default api;
