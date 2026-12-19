import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, FileCheck2, Users } from "lucide-react";
import { getAdminStats } from "../../services/adminService";
import { extractErrorMessage } from "../../utils/formatters";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Platform-wide admin overview displaying user, company, job, and application counts.
 */
export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminStats();
      setStats(data?.stats || {});
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load admin statistics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) return <LoadingState message="Loading platform metrics..." />;

  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  const metrics = [
    { label: "Total Users", value: stats?.users ?? 0, icon: Users, to: "/admin/users" },
    { label: "Job Seekers", value: stats?.students ?? 0, icon: Users, to: "/admin/users" },
    { label: "Recruiters", value: stats?.recruiters ?? 0, icon: Users, to: "/admin/users" },
    { label: "Companies", value: stats?.companies ?? 0, icon: Building2, to: "/admin/companies" },
    { label: "Posted Jobs", value: stats?.jobs ?? 0, icon: Briefcase, to: "/admin/jobs" },
    { label: "Applications", value: stats?.applications ?? 0, icon: FileCheck2, to: "/admin/jobs" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Admin dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Monitor platform activity and moderate users, companies, and job postings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/users">
            <Button variant="outline" size="sm">Manage users</Button>
          </Link>
          <Link to="/admin/jobs">
            <Button variant="outline" size="sm">Manage jobs</Button>
          </Link>
          <Link to="/admin/companies">
            <Button variant="outline" size="sm">Manage companies</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="block">
              <Card className="p-5 transition-colors hover:border-gray-300">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-600">{item.label}</p>
                  <Icon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-gray-900">{item.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
