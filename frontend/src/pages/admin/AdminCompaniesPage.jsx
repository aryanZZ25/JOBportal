import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAdminCompany, getAllPlatformCompanies } from "../../services/adminService";
import { extractErrorMessage, formatDate } from "../../utils/formatters";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Admin moderation view for all registered companies on the platform.
 */
export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPlatformCompanies();
      setCompanies(Array.isArray(data?.companies) ? data.companies : []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load companies."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminCompany(deleteTarget._id);
      toast.success(res?.message || "Company deleted.");
      setCompanies((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to delete company."));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = companies.filter((c) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      (c.name || "").toLowerCase().includes(term) ||
      (c.location || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Manage companies</h1>
        <p className="mt-1 text-sm text-gray-600">
          Review registered companies and remove invalid entries.
        </p>
      </div>

      {!loading && !error && companies.length > 0 && (
        <div className="max-w-xs">
          <Input
            label="Filter companies"
            placeholder="Company name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading && <LoadingState message="Loading companies..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadCompanies} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No companies found"
          description={
            companies.length === 0
              ? "No companies have been registered yet."
              : "Try clearing your filter."
          }
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Website</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filtered.map((company) => (
                  <tr key={company._id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-3.5 font-medium text-gray-900">
                      {company.name}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{company.location}</td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {company.userId?.fullname || company.userId?.email || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      {company.website ? (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                        >
                          Visit
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {formatDate(company.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(company)}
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

          <div className="divide-y divide-gray-200 md:hidden">
            {filtered.map((company) => (
              <div key={company._id} className="space-y-2 p-4">
                <p className="text-sm font-semibold text-gray-900">{company.name}</p>
                <p className="text-xs text-gray-600">
                  {company.location} • Owner: {company.userId?.fullname || "—"}
                </p>
                <div className="flex items-center justify-between pt-1 text-xs text-gray-500">
                  <span>Created {formatDate(company.createdAt)}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteTarget(company)}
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
        title="Delete company"
        description={`Are you sure you want to delete "${deleteTarget?.name || "this company"}"? All jobs and applications under this company will also be deleted.`}
        confirmLabel="Delete company"
        confirmVariant="danger"
      />
    </div>
  );
}
