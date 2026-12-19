import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { deleteJob, getRecruiterJobs } from "../../services/jobService";
import { extractErrorMessage, formatDate, formatSalary } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Recruiter dashboard listing jobs created by the current recruiter.
 */
export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getRecruiterJobs();
      setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load your posted jobs."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteJob(deleteTarget._id);
      toast.success(res?.message || "Job deleted.");
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to delete job."));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = jobs.filter((job) =>
    (job.title || "").toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Recruiter dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your posted openings and review incoming applicants.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/recruiter/companies">
            <Button variant="outline">Companies</Button>
          </Link>
          <Link to="/recruiter/jobs/new">
            <Button>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post a job
            </Button>
          </Link>
        </div>
      </div>

      {!loading && !error && jobs.length > 0 && (
        <div className="max-w-xs">
          <Input
            label="Filter posted jobs"
            placeholder="Search by job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading && <LoadingState message="Loading your posted jobs..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadJobs} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title={jobs.length === 0 ? "No jobs posted yet" : "No matching jobs"}
          description={
            jobs.length === 0
              ? "Post your first job opening to start receiving applications."
              : "Try a different title filter."
          }
          action={
            jobs.length === 0 && (
              <Link to="/recruiter/jobs/new">
                <Button size="sm">Post a job</Button>
              </Link>
            )
          }
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Job Title</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Salary</th>
                  <th className="px-5 py-3">Posted</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filtered.map((job) => {
                  const applicantCount = Array.isArray(job.applications)
                    ? job.applications.length
                    : 0;
                  const companyName = job.company?.name || "—";
                  return (
                    <tr key={job._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="hover:text-blue-700 hover:underline"
                        >
                          {job.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{companyName}</td>
                      <td className="px-5 py-3.5 text-gray-600">{job.location}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="blue">{job.jobType}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {formatSalary(job.salary)}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">{applicantCount}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link to={`/recruiter/jobs/${job._id}/applicants`}>
                            <Button variant="outline" size="sm">
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              Applicants
                            </Button>
                          </Link>
                          <Link to={`/recruiter/jobs/${job._id}/edit`}>
                            <Button variant="outline" size="sm" aria-label={`Edit ${job.title}`}>
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`Delete ${job.title}`}
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => setDeleteTarget(job)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-gray-200 md:hidden">
            {filtered.map((job) => {
              const applicantCount = Array.isArray(job.applications)
                ? job.applications.length
                : 0;
              return (
                <div key={job._id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-sm font-semibold text-gray-900 hover:text-blue-700"
                    >
                      {job.title}
                    </Link>
                    <Badge variant="blue">{job.jobType}</Badge>
                  </div>
                  <p className="text-xs text-gray-600">
                    {job.company?.name ? `${job.company.name} • ` : ""}
                    {job.location} • {formatSalary(job.salary)} • Posted{" "}
                    {formatDate(job.createdAt)}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-gray-600">
                      {applicantCount} applicant{applicantCount === 1 ? "" : "s"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Link to={`/recruiter/jobs/${job._id}/applicants`}>
                        <Button variant="outline" size="sm">
                          Applicants
                        </Button>
                      </Link>
                      <Link to={`/recruiter/jobs/${job._id}/edit`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(job)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete job posting"
        description={`Are you sure you want to delete "${deleteTarget?.title || "this job"}"? All associated applications will also be removed.`}
        confirmLabel="Delete job"
        confirmVariant="danger"
      />
    </div>
  );
}
