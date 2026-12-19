/**
 * Extract a human-readable error message from an Axios or generic Error.
 * @param {unknown} error
 * @param {string} fallback
 * @returns {string}
 */
export function extractErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (typeof error === "string") return error;

  const responseMessage = error?.response?.data?.message;
  if (typeof responseMessage === "string" && responseMessage.trim()) {
    return responseMessage;
  }

  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Please check if the backend server is running.";
  }

  if (error?.message === "Network Error") {
    return "Unable to reach the server. Please ensure the backend API is running.";
  }

  return error?.message || fallback;
}

/**
 * Format numeric salary with locale grouping.
 * @param {number|string|undefined|null} salary
 * @returns {string}
 */
export function formatSalary(salary) {
  if (salary === undefined || salary === null || salary === "") return "Not specified";
  const num = Number(salary);
  if (Number.isNaN(num)) return String(salary);
  return num.toLocaleString();
}

/**
 * Format an ISO timestamp into a concise date string (e.g., "Dec 19, 2026").
 * @param {string|Date|undefined|null} dateValue
 * @returns {string}
 */
export function formatDate(dateValue) {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format relative posted time (e.g., "Today", "3d ago").
 * @param {string|Date|undefined|null} dateValue
 * @returns {string}
 */
export function formatRelativeDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 30) return `${diffDays} days ago`;
  return formatDate(dateValue);
}

/**
 * Map application status string to consistent display label and badge variant.
 * @param {string|undefined|null} status
 * @returns {{ label: string, variant: 'neutral'|'green'|'red'|'amber' }}
 */
export function getStatusMeta(status) {
  const normalized = String(status || "Pending").trim().toLowerCase();
  if (normalized === "accepted") return { label: "Accepted", variant: "green" };
  if (normalized === "rejected") return { label: "Rejected", variant: "red" };
  return { label: "Pending", variant: "amber" };
}
