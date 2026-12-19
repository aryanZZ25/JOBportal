import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { deleteAdminUser, getAllUsers } from "../../services/adminService";
import { extractErrorMessage, formatDate } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "student", label: "Job Seekers" },
  { value: "recruiter", label: "Recruiters" },
  { value: "admin", label: "Admins" },
];

function roleBadgeVariant(role) {
  if (role === "admin") return "amber";
  if (role === "recruiter") return "blue";
  return "neutral";
}

/**
 * Admin user directory with role filtering and account deletion.
 */
export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllUsers();
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load users."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminUser(deleteTarget._id);
      toast.success(res?.message || "User deleted.");
      setUsers((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to delete user."));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter && u.role !== roleFilter) return false;
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      (u.fullname || "").toLowerCase().includes(term) ||
      (u.email || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Manage users</h1>
        <p className="mt-1 text-sm text-gray-600">
          View all registered job seekers, recruiters, and admins.
        </p>
      </div>

      {!loading && !error && users.length > 0 && (
        <div className="grid gap-3 sm:max-w-lg sm:grid-cols-2">
          <Input
            label="Search users"
            placeholder="Name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={ROLE_OPTIONS}
          />
        </div>
      )}

      {loading && <LoadingState message="Loading users..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadUsers} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No matching users"
          description="Try clearing your search or role filter."
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filtered.map((item) => {
                  const isSelf = item._id === currentUser?._id;
                  return (
                    <tr key={item._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {item.fullname}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{item.email}</td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {item.phoneNumber || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={roleBadgeVariant(item.role)}>
                          {item.role === "student" ? "Job Seeker" : item.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isSelf}
                          title={isSelf ? "You cannot delete your own account" : "Delete user"}
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-gray-200 md:hidden">
            {filtered.map((item) => {
              const isSelf = item._id === currentUser?._id;
              return (
                <div key={item._id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.fullname}</p>
                      <p className="text-xs text-gray-600">{item.email}</p>
                    </div>
                    <Badge variant={roleBadgeVariant(item.role)}>
                      {item.role === "student" ? "Job Seeker" : item.role}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs text-gray-500">
                    <span>Joined {formatDate(item.createdAt)}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSelf}
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteTarget(item)}
                    >
                      Delete
                    </Button>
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
        title="Delete user account"
        description={`Are you sure you want to delete "${deleteTarget?.fullname || deleteTarget?.email}"? Any associated jobs, companies, or applications will also be removed.`}
        confirmLabel="Delete user"
        confirmVariant="danger"
      />
    </div>
  );
}
