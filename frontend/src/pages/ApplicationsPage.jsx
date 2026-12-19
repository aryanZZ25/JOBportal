import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { getAppliedJobs, withdrawApplication } from "../services/applicationService";
import { extractErrorMessage, formatDate, getStatusMeta } from "../utils/formatters";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StateViews";

/**
 * Job seeker applications list showing submitted applications, status badges, and withdraw action.
 */
export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAppliedJobs();
      setApplications(Array.isArray(data?.application) ? data.application : []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load your applications."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      const res = await withdrawApplication(withdrawTarget._id);
      toast.success(res?.message || "Application withdrawn.");
      setApplications((prev) => prev.filter((item) => item._id !== withdrawTarget._id));
      setWithdrawTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to withdraw application."));
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">My applications</h1>
          <p className="mt-1 text-sm text-gray-600">
            Track the status of jobs you have applied to.
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="outline" size="sm">
            Browse jobs
          </Button>
        </Link>
      </div>

      {loading && <LoadingState message="Loading your applications..." />}

      {!loading && error && (
        <ErrorState message={error} onRetry={loadApplications} />
      )}

      {!loading && !error && applications.length === 0 && (
        <EmptyState
          title="No applications yet"
          description="You haven't applied to any jobs yet. Browse open positions to get started."
          action={
            <Link to="/jobs">
              <Button size="sm">Find jobs</Button>
            </Link>
          }
        />
      )}

      {!loading && !error && applications.length > 0 && (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {applications.map((item) => {
                  const statusMeta = getStatusMeta(item.status);
                  const job = item.job || {};
                  const companyName = job.company?.name || "—";

                  return (
                    <tr key={item._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {job._id ? (
                          <Link
                            to={`/jobs/${job._id}`}
                            className="hover:text-blue-700 hover:underline"
                          >
                            {job.title || "Job"}
                          </Link>
                        ) : (
                          job.title || "Job unavailable"
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{companyName}</td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {job.location || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {statusMeta.label === "Pending" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => setWithdrawTarget(item)}
                          >
                            Withdraw
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-gray-200 sm:hidden">
            {applications.map((item) => {
              const statusMeta = getStatusMeta(item.status);
              const job = item.job || {};
              return (
                <div key={item._id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={job._id ? `/jobs/${job._id}` : "#"}
                      className="text-sm font-semibold text-gray-900 hover:text-blue-700"
                    >
                      {job.title || "Job"}
                    </Link>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  </div>
                  <p className="text-xs text-gray-600">
                    {job.company?.name || "Company"} • {job.location || "—"}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-gray-500">
                      Applied {formatDate(item.createdAt)}
                    </span>
                    {statusMeta.label === "Pending" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setWithdrawTarget(item)}
                      >
                        Withdraw
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(withdrawTarget)}
        onClose={() => !withdrawing && setWithdrawTarget(null)}
        onConfirm={handleConfirmWithdraw}
        loading={withdrawing}
        title="Withdraw application"
        description={`Are you sure you want to withdraw your application for "${withdrawTarget?.job?.title || "this role"}"?`}
        confirmLabel="Withdraw application"
        confirmVariant="danger"
      />
    </div>
  );
}
