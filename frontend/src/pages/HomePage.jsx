import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllJobs } from "../services/jobService";
import { extractErrorMessage } from "../utils/formatters";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StateViews";
import JobCard from "../components/jobs/JobCard";

/**
 * Public home page featuring job keyword search and recent job listings.
 */
export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);

  const loadRecentJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    setRequiresLogin(false);
    try {
      const data = await getAllJobs("", { skipAuthRedirect: !isAuthenticated });
      const list = Array.isArray(data?.jobs) ? data.jobs : [];
      setJobs(list.slice(0, 6));
    } catch (err) {
      if (err?.response?.status === 401) {
        setRequiresLogin(true);
        setError("Sign in to browse current job openings.");
      } else {
        setError(extractErrorMessage(err, "Unable to load recent jobs."));
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadRecentJobs();
  }, [loadRecentJobs]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    navigate(trimmed ? `/jobs?keyword=${encodeURIComponent(trimmed)}` : "/jobs");
  };

  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            Find jobs by title or description
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Search open roles from registered companies and apply directly with your profile.
          </p>
        </div>

        <form onSubmit={handleSearch} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="home-job-search" className="sr-only">
              Search jobs
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="home-job-search"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Job title, keyword, or skill (e.g. Frontend, Node)"
              className="block w-full rounded-md border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <Button type="submit" className="sm:w-auto">
            Search jobs
          </Button>
        </form>
      </Card>

      <section aria-labelledby="recent-jobs-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="recent-jobs-heading" className="text-lg font-semibold text-gray-900">
            Latest job openings
          </h2>
          <Link
            to="/jobs"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            View all jobs
          </Link>
        </div>

        {loading && <LoadingState message="Loading latest jobs..." />}

        {!loading && error && (
          <Card className="p-6 text-center">
            {requiresLogin ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">{error}</p>
                <div className="flex justify-center gap-3">
                  <Link to="/login">
                    <Button size="sm">Sign in</Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="outline" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <ErrorState message={error} onRetry={loadRecentJobs} />
            )}
          </Card>
        )}

        {!loading && !error && jobs.length === 0 && (
          <EmptyState
            title="No jobs posted yet"
            description="Check back soon or register as a recruiter to post the first opening."
          />
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
