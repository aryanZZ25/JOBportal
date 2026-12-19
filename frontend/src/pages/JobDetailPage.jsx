import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Building2, Calendar, CheckCircle2, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { applyToJob, getAppliedJobs } from "../services/applicationService";
import { getJobById } from "../services/jobService";
import { extractErrorMessage, formatDate, formatSalary } from "../utils/formatters";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { ErrorState, LoadingState } from "../components/common/StateViews";

/**
 * Job detail page displaying full description, requirements, and apply action.
 */
export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent } = useAuth();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);

  const loadJobDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    setRequiresLogin(false);
    try {
      const data = await getJobById(id, { skipAuthRedirect: !isAuthenticated });
      setJob(data?.job || null);

      if (isAuthenticated && isStudent) {
        try {
          const appsData = await getAppliedJobs();
          const apps = Array.isArray(appsData?.application) ? appsData.application : [];
          const matched = apps.some((item) => item?.job?._id === id || item?.job === id);
          setHasApplied(matched);
        } catch {
          // Non-blocking: backend still enforces duplicate check on apply
        }
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        setRequiresLogin(true);
        setError("Sign in to view this job's full details.");
      } else {
        setError(extractErrorMessage(err, "Unable to load job details."));
      }
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated, isStudent]);

  useEffect(() => {
    loadJobDetails();
  }, [loadJobDetails]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setApplying(true);
    try {
      const res = await applyToJob(id);
      setHasApplied(true);
      toast.success(res?.message || "Application submitted.");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to submit application."));
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading job details..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to jobs
        </Link>
        <Card className="p-6 text-center">
          {requiresLogin ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-700">{error}</p>
              <Link to="/login">
                <Button size="sm">Sign in</Button>
              </Link>
            </div>
          ) : (
            <ErrorState message={error} onRetry={loadJobDetails} />
          )}
        </Card>
      </div>
    );
  }

  if (!job) return null;

  const companyName =
    typeof job.company === "object" && job.company !== null
      ? job.company.name
      : "Registered Company";

  const requirements = Array.isArray(job.requirements)
    ? job.requirements.map((item) => String(item).trim()).filter(Boolean)
    : [];

  return (
    <div className="space-y-5">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to jobs
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-gray-900">{job.title}</h1>
              {job.jobType && <Badge variant="blue">{job.jobType}</Badge>}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-gray-400" aria-hidden="true" />
                {companyName}
              </span>
              {job.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gray-400" aria-hidden="true" />
                  {job.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-gray-400" aria-hidden="true" />
                Posted {formatDate(job.createdAt)}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {!isAuthenticated ? (
              <Link to="/login">
                <Button>Sign in to apply</Button>
              </Link>
            ) : isStudent ? (
              hasApplied ? (
                <Button variant="secondary" disabled>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Applied
                </Button>
              ) : (
                <Button onClick={handleApply} loading={applying}>
                  Apply now
                </Button>
              )
            ) : (
              <Badge variant="neutral">Recruiter view</Badge>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-b border-gray-200 py-5 sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Salary
            </dt>
            <dd className="mt-1 text-sm font-semibold text-gray-900">
              {formatSalary(job.salary)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Experience
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
              <Briefcase className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
              {job.experienceLevel} year{Number(job.experienceLevel) === 1 ? "" : "s"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Position / Openings
            </dt>
            <dd className="mt-1 text-sm font-semibold text-gray-900">
              {job.position || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Applicants
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
              <Users className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
              {Array.isArray(job.applications) ? job.applications.length : 0}
            </dd>
          </div>
        </dl>

        <div className="mt-6 space-y-6">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-gray-900">Job description</h2>
            <p className="whitespace-pre-line text-sm leading-6 text-gray-700">
              {job.description}
            </p>
          </section>

          {requirements.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">Requirements</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                {requirements.map((req, index) => (
                  <li key={`${req}-${index}`}>{req}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Card>
    </div>
  );
}
