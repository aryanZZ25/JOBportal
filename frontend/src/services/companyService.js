import api from "./api";

/**
 * Register a new company for the authenticated recruiter.
 * @param {{ companyName: string }} payload
 */
export async function registerCompany(payload) {
  const { data } = await api.post("/company/register", payload);
  return data;
}

/**
 * Fetch companies created by the authenticated recruiter.
 */
export async function getCompanies() {
  const { data } = await api.get("/company/get");
  return data;
}

/**
 * Fetch a single company by ID.
 * @param {string} companyId
 */
export async function getCompanyById(companyId) {
  const { data } = await api.get(`/company/get/${companyId}`);
  return data;
}

/**
 * Update company profile details.
 * @param {string} companyId
 * @param {{ name: string, description?: string, website?: string, location: string }} payload
 */
export async function updateCompany(companyId, payload) {
  const { data } = await api.put(`/company/update/${companyId}`, payload);
  return data;
}
