
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

const API_URL = (
  configuredApiUrl || "http://localhost:5000"
).replace(/\/+$/, "");

export const API_BASE_URL = API_URL;

export default `${API_URL}/api`;
