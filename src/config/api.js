/**
 * Single source of truth for the backend API address.
 *
 * Set in the project-root .env (Vite reads it at dev/build time):
 *   VITE_API_BASE_URL=http://localhost:5000/api
 * For production, set it to your deployed backend, e.g. https://api.example.com/api
 */
const fromBase = import.meta.env.VITE_API_BASE_URL;
const fromServer = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/api`
  : "";

export const API_BASE_URL = (fromBase || fromServer || "http://localhost:5000/api").replace(/\/$/, "");

/** Build a full API URL from a path such as "/guidelines". */
export const apiUrl = (path) => `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
