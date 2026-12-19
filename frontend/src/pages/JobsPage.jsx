import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useDebounce } from "../hooks/useDebounce";
import { getAllJobs } from "../services/jobService";
import { extractErrorMessage } from "../utils/formatters";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Pagination from "../components/common/Pagination";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StateViews";
import JobCard from "../components/jobs/JobCard";
import JobFilters from "../components/jobs/JobFilters";

const PAGE_SIZE = 10;

function matchesSalaryRange(salary, range) {
  if (!range) return true;
  const num = Number(salary);
  if (Number.isNaN(num)) return false;
  if (range === "0-50000") return num <= 50000;
  if (range === "50000-100000") return num > 50000 && num <= 100000;
  if (range === "100000+") return num > 100000;
  return true;
}

/**
 * Job listings page with URL-synced search, sidebar/mobile filters, and pagination.
 */
export default function JobsPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlKeyword = searchParams.get("keyword") || "";
  const selectedLocation = searchParams.get("location") || "";
  const selectedJobType = searchParams.get("jobType") || "";
  const selectedSalary = searchParams.get("salary") || "";
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlKeyword);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL when debounced search text changes
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlKeyword) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set("keyword", trimmed);
    } else {
      next.delete("keyword");
    }
    next.delete("page");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlKeyword, searchParams, setSearchParams]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    setRequiresLogin(false);
    try {
      const data = await getAllJobs(urlKeyword, {
        skipAuthRedirect: !isAuthenticated,
      });
      setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
    } catch (err) {
      if (err?.response?.status === 401) {
        setRequiresLogin(true);
        setError("Sign in to browse and search job openings.");
      } else {
        setError(extractErrorMessage(err, "Unable to fetch jobs."));
      }
    } finally {
      setLoading(false);
    }
  }, [urlKeyword, isAuthenticated]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const availableLocations = useMemo(() => {
    const set = new Set(jobs.map((j) => j.location).filter(Boolean));
    return Array.from(set).sort();
  }, [jobs]);

  const availableJobTypes = useMemo(() => {
    const set = new Set(jobs.map((j) => j.jobType).filter(Boolean));
    return Array.from(set).sort();
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (selectedLocation && job.location !== selectedLocation) return false;
      if (selectedJobType && job.jobType !== selectedJobType) return false;
      if (!matchesSalaryRange(job.salary, selectedSalary)) return false;
      return true;
    });
  }, [jobs, selectedLocation, selectedJobType, selectedSalary]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, safePage]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Job openings</h1>
          <p className="text-sm text-gray-600">
            {loading
              ? "Searching openings..."
              : `${filteredJobs.length} job${filteredJobs.length === 1 ? "" : "s"} found`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-80">
            <label htmlFor="jobs-keyword-search" className="sr-only">
              Search jobs by keyword
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="jobs-keyword-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or description..."
              className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-9 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Button
            variant="outline"
            size="md"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden"
            aria-expanded={mobileFiltersOpen}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </Button>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="lg:hidden">
          <JobFilters
            locations={availableLocations}
            jobTypes={availableJobTypes}
            selectedLocation={selectedLocation}
            selectedJobType={selectedJobType}
            selectedSalary={selectedSalary}
            onFilterChange={updateParam}
            onClear={clearAllFilters}
          />
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden w-64 shrink-0 lg:block">
          <JobFilters
            locations={availableLocations}
            jobTypes={availableJobTypes}
            selectedLocation={selectedLocation}
            selectedJobType={selectedJobType}
            selectedSalary={selectedSalary}
            onFilterChange={updateParam}
            onClear={clearAllFilters}
          />
        </aside>

        <div className="min-w-0 flex-1 space-y-4">
          {loading && <LoadingState message="Loading job listings..." />}

          {!loading && error && (
            <Card className="p-6 text-center">
              {requiresLogin ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-700">{error}</p>
                  <Link to="/login">
                    <Button size="sm">Sign in to continue</Button>
                  </Link>
                </div>
              ) : (
                <ErrorState message={error} onRetry={fetchJobs} />
              )}
            </Card>
          )}

          {!loading && !error && paginatedJobs.length === 0 && (
            <EmptyState
              title="No matching jobs"
              description="Try clearing your filters or searching with a different keyword."
              action={
                (urlKeyword || selectedLocation || selectedJobType || selectedSalary) && (
                  <Button variant="outline" size="sm" onClick={clearAllFilters}>
                    Reset filters
                  </Button>
                )
              }
            />
          )}

          {!loading && !error && paginatedJobs.length > 0 && (
            <>
              <div className="space-y-3">
                {paginatedJobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={(page) => updateParam("page", String(page))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
