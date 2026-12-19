import api from "./api";

/**
 * Apply to a job by job ID (backend route uses GET /application/apply/:id).
 * @param {string} jobId
 */
export async function applyToJob(jobId) {
  const { data } = await api.get(`/application/apply/${jobId}`);
  return data;
}

/**
 * Get all applications submitted by the authenticated job seeker.
 */
export async function getAppliedJobs() {
  const { data } = await api.get("/application/get");
  return data;
}

/**
 * Get all applicants for a recruiter's job posting.
 * @param {string} jobId
 */
export async function getJobApplicants(jobId) {
  const { data } = await api.get(`/application/${jobId}/applicants`);
  return data;
}

/**
 * Update the status of a job application.
 * @param {string} applicationId
 * @param {'Pending'|'Accepted'|'Rejected'} status
 */
export async function updateApplicationStatus(applicationId, status) {
  const { data } = await api.post(`/application/status/${applicationId}/update`, {
    status,
  });
  return data;
}

/**
 * Withdraw an application submitted by the authenticated job seeker.
 * @param {string} applicationId
 */
export async function withdrawApplication(applicationId) {
  const { data } = await api.delete(`/application/${applicationId}`);
  return data;
}
