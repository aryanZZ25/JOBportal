import { useState } from "react";
import { FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage } from "../utils/formatters";
import { validateEmail, validatePhone, validateRequired } from "../utils/validators";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import Textarea from "../components/common/Textarea";

/**
 * Job seeker profile and resume management page.
 */
export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    fullname: user?.fullname || "",
    email: user?.email || "",
    phoneNumber: user?.phoneNumber ? String(user.phoneNumber) : "",
    bio: user?.profile?.bio || "",
    skills: Array.isArray(user?.profile?.skills)
      ? user.profile.skills.join(", ")
      : "",
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
    setServerError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setResumeFile(file);
  };

  const validate = () => {
    const nextErrors = {
      fullname: validateRequired(form.fullname, "Full name"),
      email: validateEmail(form.email),
      phoneNumber: validatePhone(form.phoneNumber),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setServerError("");
    try {
      const res = await updateProfile({
        fullname: form.fullname.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        bio: form.bio.trim(),
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .join(","),
        file: resumeFile,
      });
      setResumeFile(null);
      toast.success(res?.message || "Profile updated.");
    } catch (err) {
      const msg = extractErrorMessage(err, "Unable to update profile.");
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const existingSkills = Array.isArray(user?.profile?.skills)
    ? user.profile.skills.filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Profile &amp; Resume</h1>
        <p className="mt-1 text-sm text-gray-600">
          Keep your contact details, skills, and resume up to date for recruiters.
        </p>
      </div>

      <Card className="p-6">
        <div className="mb-6 flex flex-col gap-3 border-b border-gray-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {user?.fullname || "Job Seeker"}
            </h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
          {existingSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {existingSkills.map((skill, idx) => (
                <Badge key={`${skill}-${idx}`} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="fullname"
              value={form.fullname}
              onChange={handleChange}
              error={errors.fullname}
              required
            />
            <Input
              label="Phone number"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={handleChange}
              error={errors.phoneNumber}
              required
            />
          </div>

          <Input
            label="Email address"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <Textarea
            label="Bio / Summary"
            name="bio"
            rows={3}
            placeholder="Brief summary of your experience and target roles"
            value={form.bio}
            onChange={handleChange}
          />

          <Input
            label="Skills"
            name="skills"
            placeholder="React, Node.js, SQL, TypeScript"
            helperText="Separate multiple skills with commas."
            value={form.skills}
            onChange={handleChange}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="profile-resume"
              className="block text-sm font-medium text-gray-700"
            >
              Resume (PDF)
            </label>
            <input
              id="profile-resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf"
              onChange={handleFileChange}
              className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-1 file:text-xs file:font-medium file:text-gray-700 hover:file:bg-gray-200"
            />
            {resumeFile && (
              <p className="text-xs text-gray-600">Selected: {resumeFile.name}</p>
            )}
            {user?.profile?.resume && (
              <div className="flex items-center gap-2 pt-1 text-xs text-gray-600">
                <FileText className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                <span>Current resume:</span>
                <a
                  href={user.profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                >
                  {user.profile.resumeOriginalName || "View uploaded resume"}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving}>
              Save profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
