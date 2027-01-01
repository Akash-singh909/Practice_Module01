
import { API_BASE_URL } from "../config/api";

// Keep website content cached briefly so components share one request.
const CACHE_TTL = 30 * 1000;

let cachedData = null;
let cacheTimestamp = 0;
let pendingRequest = null;

export const fetchWebsiteData = () => {
  const now = Date.now();

  // Return fresh cached data.
  if (cachedData && now - cacheTimestamp < CACHE_TTL) {
    return Promise.resolve(cachedData);
  }

  // Reuse an existing in-flight request.
  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = fetch(`${API_BASE_URL}/website-data/get`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then(async (response) => {
      const result = await response.json();

      if (!response.ok || !result?.success || !result?.data) {
        throw new Error(
          result?.message || `Website data request failed: ${response.status}`
        );
      }

      cachedData = result.data;
      cacheTimestamp = Date.now();

      return cachedData;
    })
    .catch((error) => {
      cachedData = null;
      cacheTimestamp = 0;
      throw error;
    })
    .finally(() => {
      pendingRequest = null;
    });

  return pendingRequest;
};

// Retrieve any section from the shared website-data response.
export const fetchWebsiteSection = (section) => {
  return fetchWebsiteData().then((data) => {
    return Array.isArray(data[section]) ? data[section] : [];
  });
};
