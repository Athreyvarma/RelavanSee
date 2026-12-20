import { apiRequest } from "./apiClient.js";

export function fetchHealth() {
  return apiRequest("/health");
}

export function analyzeIdea(payload) {
  return apiRequest("/check-idea", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchHistory({ q = "", category = "All", sort = "newest" } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (category && category !== "All") params.set("category", category);
  if (sort) params.set("sort", sort);
  const query = params.toString();
  return apiRequest(`/history${query ? `?${query}` : ""}`);
}

export function fetchHistoryById(id) {
  return apiRequest(`/history/${encodeURIComponent(id)}`);
}

export function saveReport(report) {
  return apiRequest("/history", {
    method: "POST",
    body: JSON.stringify(report),
  });
}

export function deleteHistoryById(id) {
  return apiRequest(`/history/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function fetchDashboardStats() {
  return apiRequest("/dashboard/stats");
}
