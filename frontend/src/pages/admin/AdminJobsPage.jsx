import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAdminJob, getAllPlatformJobs } from "../../services/adminService";
import { extractErrorMessage, formatDate, formatSalary } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Admin moderation view for all job postings across the platform.
 */
export default function AdminJobsPage() {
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
      const data = await getAllPlatformJobs();
      setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load platform jobs."));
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
      const res = await deleteAdminJob(deleteTarget._id);
      toast.success(res?.message || "Job deleted.");
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to delete job."));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = jobs.filter((job) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      (job.title || "").toLowerCase().includes(term) ||
      (job.company?.name || "").toLowerCase().includes(term) ||
      (job.location || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Manage jobs</h1>
        <p className="mt-1 text-sm text-gray-600">
          Review and remove job listings across all recruiters.
        </p>
      </div>

      {!loading && !error && jobs.length > 0 && (
        <div className="max-w-xs">
          <Input
            label="Filter jobs"
            placeholder="Title, company, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading && <LoadingState message="Loading platform jobs..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadJobs} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No jobs found"
          description={jobs.length === 0 ? "No jobs have been posted yet." : "Try clearing your filter."}
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Job Title</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Recruiter</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Salary</th>
                  <th className="px-5 py-3">Posted</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filtered.map((job) => (
                  <tr key={job._id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-3.5 font-medium text-gray-900">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="hover:text-blue-700 hover:underline"
                      >
                        {job.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {job.company?.name || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {job.created_by?.fullname || job.created_by?.email || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="blue">{job.jobType}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {formatSalary(job.salary)}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {formatDate(job.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(job)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-gray-200 lg:hidden">
            {filtered.map((job) => (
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
                  {job.company?.name || "Company"} • {job.location} • {formatSalary(job.salary)}
                </p>
                <div className="flex items-center justify-between pt-1 text-xs text-gray-500">
                  <span>Posted {formatDate(job.createdAt)}</span>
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
            ))}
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
