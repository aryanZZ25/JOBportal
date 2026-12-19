import api from "./api";

/**
 * Fetch platform-wide counts for the admin dashboard.
 */
export async function getAdminStats() {
  const { data } = await api.get("/admin/stats");
  return data;
}

/**
 * Fetch all registered users on the platform.
 * @param {{ role?: string, keyword?: string }} params
 */
export async function getAllUsers(params = {}) {
  const { data } = await api.get("/admin/users", { params });
  return data;
}

/**
 * Delete a user account by ID (and related records on backend).
 * @param {string} userId
 */
export async function deleteAdminUser(userId) {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
}

/**
 * Fetch all job postings across the platform.
 */
export async function getAllPlatformJobs() {
  const { data } = await api.get("/admin/jobs");
  return data;
}

/**
 * Delete any job posting by ID.
 * @param {string} jobId
 */
export async function deleteAdminJob(jobId) {
  const { data } = await api.delete(`/admin/jobs/${jobId}`);
  return data;
}

/**
 * Fetch all registered companies across the platform.
 */
export async function getAllPlatformCompanies() {
  const { data } = await api.get("/admin/companies");
  return data;
}

/**
 * Delete any company by ID (and its associated jobs).
 * @param {string} companyId
 */
export async function deleteAdminCompany(companyId) {
  const { data } = await api.delete(`/admin/companies/${companyId}`);
  return data;
}
