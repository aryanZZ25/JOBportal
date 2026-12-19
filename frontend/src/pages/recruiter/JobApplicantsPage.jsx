import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { getJobApplicants, updateApplicationStatus } from "../../services/applicationService";
import { extractErrorMessage, formatDate, getStatusMeta } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Recruiter view of all applicants for a specific job posting with status controls.
 */
export default function JobApplicantsPage() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getJobApplicants(id);
      setJob(data?.job || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load applicants."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const handleConfirmStatusUpdate = async () => {
    if (!pendingAction) return;
    setUpdating(true);
    try {
      const res = await updateApplicationStatus(
        pendingAction.applicationId,
        pendingAction.nextStatus
      );
      toast.success(res?.message || `Status updated to ${pendingAction.nextStatus}.`);
      setJob((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          applications: (prev.applications || []).map((app) =>
            app._id === pendingAction.applicationId
              ? { ...app, status: pendingAction.nextStatus }
              : app
          ),
        };
      });
      setPendingAction(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to update application status."));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingState message="Loading applicants..." />;

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
        <ErrorState message={error} onRetry={loadApplicants} />
      </div>
    );
  }

  const applications = Array.isArray(job?.applications) ? job.applications : [];

  return (
    <div className="space-y-5">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to dashboard
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          Applicants{job?.title ? ` — ${job.title}` : ""}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {applications.length} applicant{applications.length === 1 ? "" : "s"}
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No applicants yet"
          description="Candidates who apply to this job will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Resume</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {applications.map((app) => {
                  const applicant = app.applicant || {};
                  const statusMeta = getStatusMeta(app.status);
                  const resumeUrl = applicant.profile?.resume;

                  return (
                    <tr key={app._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {applicant.fullname || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {applicant.email || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {applicant.phoneNumber || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {resumeUrl ? (
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                          >
                            {applicant.profile?.resumeOriginalName || "Resume"}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-gray-400">Not uploaded</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={statusMeta.label === "Accepted"}
                            onClick={() =>
                              setPendingAction({
                                applicationId: app._id,
                                applicantName: applicant.fullname || "this applicant",
                                nextStatus: "Accepted",
                              })
                            }
                          >
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={statusMeta.label === "Rejected"}
                            className="text-red-600 hover:bg-red-50"
                            onClick={() =>
                              setPendingAction({
                                applicationId: app._id,
                                applicantName: applicant.fullname || "this applicant",
                                nextStatus: "Rejected",
                              })
                            }
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-gray-200 lg:hidden">
            {applications.map((app) => {
              const applicant = app.applicant || {};
              const statusMeta = getStatusMeta(app.status);
              const resumeUrl = applicant.profile?.resume;

              return (
                <div key={app._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {applicant.fullname || "Applicant"}
                      </p>
                      <p className="text-xs text-gray-600">{applicant.email || "—"}</p>
                    </div>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                    <span>Phone: {applicant.phoneNumber || "—"}</span>
                    <span>Applied: {formatDate(app.createdAt)}</span>
                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                      >
                        Resume
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={statusMeta.label === "Accepted"}
                      onClick={() =>
                        setPendingAction({
                          applicationId: app._id,
                          applicantName: applicant.fullname || "this applicant",
                          nextStatus: "Accepted",
                        })
                      }
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={statusMeta.label === "Rejected"}
                      className="text-red-600 hover:bg-red-50"
                      onClick={() =>
                        setPendingAction({
                          applicationId: app._id,
                          applicantName: applicant.fullname || "this applicant",
                          nextStatus: "Rejected",
                        })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => !updating && setPendingAction(null)}
        onConfirm={handleConfirmStatusUpdate}
        loading={updating}
        title={`${pendingAction?.nextStatus || "Update"} application`}
        description={`Are you sure you want to mark ${pendingAction?.applicantName || "this applicant"}'s application as ${pendingAction?.nextStatus}?`}
        confirmLabel={`Confirm ${pendingAction?.nextStatus || ""}`}
        confirmVariant={pendingAction?.nextStatus === "Rejected" ? "danger" : "primary"}
      />
    </div>
  );
}
