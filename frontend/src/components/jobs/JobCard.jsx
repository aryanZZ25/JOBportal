import { Link } from "react-router-dom";
import { Building2, Clock, MapPin, Briefcase } from "lucide-react";
import Badge from "../common/Badge";
import Card from "../common/Card";
import { formatRelativeDate, formatSalary } from "../../utils/formatters";

/**
 * Standard job listing card showing title, company, location, salary, type, and posted date.
 */
export default function JobCard({ job }) {
  const companyName =
    typeof job.company === "object" && job.company !== null
      ? job.company.name
      : "Company";

  const postedLabel = formatRelativeDate(job.createdAt);

  return (
    <Card className="p-5 transition-colors hover:border-gray-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/jobs/${job._id}`}
              className="text-base font-semibold text-gray-900 hover:text-blue-700 hover:underline"
            >
              {job.title}
            </Link>
            {job.jobType && <Badge variant="blue">{job.jobType}</Badge>}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
              {companyName}
            </span>
            {job.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                {job.location}
              </span>
            )}
            {job.experienceLevel !== undefined && job.experienceLevel !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                {job.experienceLevel} yr{Number(job.experienceLevel) === 1 ? "" : "s"} exp
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-sm font-semibold text-gray-900">
            {formatSalary(job.salary)}
          </p>
          {postedLabel && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {postedLabel}
            </span>
          )}
        </div>
      </div>

      {job.description && (
        <p className="mt-3 line-clamp-2 text-sm text-gray-600">{job.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-xs text-gray-500">
          {job.position ? `${job.position}` : "Open position"}
        </span>
        <Link
          to={`/jobs/${job._id}`}
          className="text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline"
        >
          View details
        </Link>
      </div>
    </Card>
  );
}
