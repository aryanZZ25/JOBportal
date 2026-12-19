import api from "./api";

/**
 * Register a new user account.
 * @param {{ fullname: string, email: string, phoneNumber: string|number, password: string, role: 'student'|'recruiter' }} payload
 */
export async function registerUser(payload) {
  const { data } = await api.post("/user/register", payload);
  return data;
}

/**
 * Log in an existing user (sets HttpOnly/cookie JWT on backend).
 * @param {{ email: string, password: string, role: 'student'|'recruiter' }} payload
 */
export async function loginUser(payload) {
  const { data } = await api.post("/user/login", payload);
  return data;
}

/**
 * Log out current user and clear auth cookie.
 */
export async function logoutUser() {
  const { data } = await api.get("/user/logout");
  return data;
}

/**
 * Fetch the currently authenticated user profile.
 * @param {{ skipAuthRedirect?: boolean }} options
 */
export async function getCurrentUser(options = {}) {
  const { data } = await api.get("/user/me", {
    skipAuthRedirect: options.skipAuthRedirect,
  });
  return data;
}

/**
 * Update the authenticated user's profile and optional resume file.
 * @param {{ fullname?: string, email?: string, phoneNumber?: string|number, bio?: string, skills?: string, file?: File|null }} payload
 */
export async function updateUserProfile(payload) {
  if (payload.file) {
    const formData = new FormData();
    if (payload.fullname) formData.append("fullname", payload.fullname);
    if (payload.email) formData.append("email", payload.email);
    if (payload.phoneNumber) formData.append("phoneNumber", String(payload.phoneNumber));
    if (payload.bio !== undefined) formData.append("bio", payload.bio);
    if (payload.skills !== undefined) formData.append("skills", payload.skills);
    formData.append("file", payload.file);

    const { data } = await api.post("/user/profile/update", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  }

  const { data } = await api.post("/user/profile/update", {
    fullname: payload.fullname,
    email: payload.email,
    phoneNumber: payload.phoneNumber,
    bio: payload.bio,
    skills: payload.skills,
  });
  return data;
}
