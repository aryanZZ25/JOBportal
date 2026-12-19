import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { getCompanies } from "../../services/companyService";
import { createJob, getJobById, updateJob } from "../../services/jobService";
import { extractErrorMessage } from "../../utils/formatters";
import { validateNumber, validateRequired } from "../../utils/validators";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Textarea from "../../components/common/Textarea";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

const JOB_TYPE_OPTIONS = [
  { value: "Full-time", label: "Full-time" },
  { value: "Part-time", label: "Part-time" },
  { value: "Contract", label: "Contract" },
  { value: "Internship", label: "Internship" },
  { value: "Remote", label: "Remote" },
];

/**
 * Recruiter form to create a new job posting or edit an existing one.
 */
export default function PostJobPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [initError, setInitError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    jobType: "Full-time",
    experience: "",
    position: "",
    companyId: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadInitialData = useCallback(async () => {
    setLoadingInit(true);
    setInitError("");
    try {
      const companiesRes = await getCompanies();
      const raw = companiesRes?.companies;
      const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
      setCompanies(list);

      if (isEditMode) {
        const jobRes = await getJobById(id);
        const job = jobRes?.job;
        if (job) {
          const companyId =
            typeof job.company === "object" && job.company !== null
              ? job.company._id
              : job.company || "";
          setForm({
            title: job.title || "",
            description: job.description || "",
            requirements: Array.isArray(job.requirements)
              ? job.requirements.join(", ")
              : "",
            salary: job.salary !== undefined ? String(job.salary) : "",
            location: job.location || "",
            jobType: job.jobType || "Full-time",
            experience:
              job.experienceLevel !== undefined ? String(job.experienceLevel) : "",
            position: job.position || "",
            companyId,
          });
        }
      } else if (list.length > 0) {
        setForm((prev) => ({
          ...prev,
          companyId: prev.companyId || list[0]._id,
        }));
      }
    } catch (err) {
      setInitError(
        extractErrorMessage(err, "Unable to load form data.")
      );
    } finally {
      setLoadingInit(false);
    }
  }, [id, isEditMode]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
    setServerError("");
  };

  const validate = () => {
    const nextErrors = {
      title: validateRequired(form.title, "Job title"),
      description: validateRequired(form.description, "Description"),
      requirements: validateRequired(form.requirements, "Requirements"),
      salary: validateNumber(form.salary, "Salary"),
      location: validateRequired(form.location, "Location"),
      jobType: validateRequired(form.jobType, "Job type"),
      experience: validateNumber(form.experience, "Experience"),
      position: validateRequired(form.position, "Position / openings"),
      companyId: validateRequired(form.companyId, "Company"),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      requirements: form.requirements
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .join(","),
      salary: Number(form.salary),
      location: form.location.trim(),
      jobType: form.jobType,
      experience: Number(form.experience),
      position: form.position.trim(),
      companyId: form.companyId,
      userId: user?._id || "",
    };

    try {
      const res = isEditMode
        ? await updateJob(id, payload)
        : await createJob(payload);
      toast.success(
        res?.message || (isEditMode ? "Job updated." : "Job posted successfully.")
      );
      navigate("/recruiter/jobs");
    } catch (err) {
      const msg = extractErrorMessage(
        err,
        isEditMode ? "Unable to update job." : "Unable to post job."
      );
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to dashboard
      </Link>

      {loadingInit && <LoadingState message="Loading..." />}

      {!loadingInit && initError && (
        <ErrorState message={initError} onRetry={loadInitialData} />
      )}

      {!loadingInit && !initError && companies.length === 0 && (
        <EmptyState
          title="Register a company before posting a job"
          description="Every job listing must be associated with one of your companies."
          action={
            <Link to="/recruiter/companies">
              <Button size="sm">Go to Companies</Button>
            </Link>
          }
        />
      )}

      {!loadingInit && !initError && companies.length > 0 && (
        <Card className="p-6">
          <div className="mb-5">
            <h1 className="text-xl font-semibold text-gray-900">
              {isEditMode ? "Edit job posting" : "Post a new job"}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Provide accurate role details, compensation, and requirements.
            </p>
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
            <Select
              label="Company"
              name="companyId"
              value={form.companyId}
              onChange={handleChange}
              error={errors.companyId}
              placeholder="Select a company"
              options={companies.map((c) => ({ value: c._id, label: c.name }))}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Job title"
                name="title"
                placeholder="Senior Frontend Developer"
                value={form.title}
                onChange={handleChange}
                error={errors.title}
                required
              />
              <Input
                label="Location"
                name="location"
                placeholder="Bengaluru / Remote"
                value={form.location}
                onChange={handleChange}
                error={errors.location}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                label="Job type"
                name="jobType"
                value={form.jobType}
                onChange={handleChange}
                error={errors.jobType}
                options={JOB_TYPE_OPTIONS}
                required
              />
              <Input
                label="Salary"
                name="salary"
                type="number"
                min="0"
                placeholder="85000"
                value={form.salary}
                onChange={handleChange}
                error={errors.salary}
                required
              />
              <Input
                label="Experience (years)"
                name="experience"
                type="number"
                min="0"
                placeholder="2"
                value={form.experience}
                onChange={handleChange}
                error={errors.experience}
                required
              />
            </div>

            <Input
              label="Position / openings"
              name="position"
              placeholder="2 openings"
              value={form.position}
              onChange={handleChange}
              error={errors.position}
              required
            />

            <Input
              label="Requirements"
              name="requirements"
              placeholder="React, JavaScript, REST APIs, Git"
              helperText="Separate multiple requirements with commas."
              value={form.requirements}
              onChange={handleChange}
              error={errors.requirements}
              required
            />

            <Textarea
              label="Job description"
              name="description"
              rows={5}
              placeholder="Describe day-to-day responsibilities, team structure, and qualifications."
              value={form.description}
              onChange={handleChange}
              error={errors.description}
              required
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <Link to="/recruiter/jobs">
                <Button variant="outline" disabled={submitting}>
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={submitting}>
                {isEditMode ? "Save changes" : "Publish job"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
