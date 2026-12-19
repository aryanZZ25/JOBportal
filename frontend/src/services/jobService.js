import api from "./api";

/**
 * Fetch all jobs, optionally filtered by keyword query param.
 * @param {string} keyword
 * @param {{ skipAuthRedirect?: boolean }} options
 */
export async function getAllJobs(keyword = "", options = {}) {
  const params = keyword.trim() ? { keyword: keyword.trim() } : {};
  const { data } = await api.get("/job/get", {
    params,
    skipAuthRedirect: options.skipAuthRedirect,
  });
  return data;
}

/**
 * Fetch a single job by ID.
 * @param {string} jobId
 * @param {{ skipAuthRedirect?: boolean }} options
 */
export async function getJobById(jobId, options = {}) {
  const { data } = await api.get(`/job/get/${jobId}`, {
    skipAuthRedirect: options.skipAuthRedirect,
  });
  return data;
}

/**
 * Fetch jobs posted by the currently authenticated recruiter.
 */
export async function getRecruiterJobs() {
  const { data } = await api.get("/job/getadminjobs");
  return data;
}

/**
 * Post a new job opening as a recruiter.
 * @param {{
 *   title: string,
 *   description: string,
 *   requirements: string,
 *   salary: number,
 *   location: string,
 *   jobType: string,
 *   experience: number,
 *   position: string,
 *   companyId: string,
 *   userId: string
 * }} payload
 */
export async function createJob(payload) {
  const { data } = await api.post("/job/post", payload);
  return data;
}

/**
 * Update an existing job posting.
 * @param {string} jobId
 * @param {Record<string, unknown>} payload
 */
export async function updateJob(jobId, payload) {
  const { data } = await api.put(`/job/update/${jobId}`, payload);
  return data;
}

/**
 * Delete a job posting by ID.
 * @param {string} jobId
 */
export async function deleteJob(jobId) {
  const { data } = await api.delete(`/job/delete/${jobId}`);
  return data;
}
