import Button from "../common/Button";
import Card from "../common/Card";

const SALARY_RANGES = [
  { value: "", label: "Any salary" },
  { value: "0-50000", label: "Up to 50,000" },
  { value: "50000-100000", label: "50,000 – 100,000" },
  { value: "100000+", label: "100,000+" },
];

/**
 * Filter sidebar/panel for job listings (location, job type, salary range).
 */
export default function JobFilters({
  locations = [],
  jobTypes = [],
  selectedLocation,
  selectedJobType,
  selectedSalary,
  onFilterChange,
  onClear,
}) {
  const hasActiveFilters = Boolean(selectedLocation || selectedJobType || selectedSalary);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="text-sm font-semibold text-gray-900">Filters</h2>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="px-2 py-1 text-xs">
            Clear all
          </Button>
        )}
      </div>

      <div className="mt-4 space-y-5">
        <div>
          <label
            htmlFor="filter-location"
            className="block text-xs font-semibold uppercase tracking-wide text-gray-500"
          >
            Location
          </label>
          <select
            id="filter-location"
            value={selectedLocation}
            onChange={(e) => onFilterChange("location", e.target.value)}
            className="mt-2 block w-full rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">All locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Job Type
          </p>
          <div className="mt-2 space-y-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="radio"
                name="jobType"
                value=""
                checked={selectedJobType === ""}
                onChange={() => onFilterChange("jobType", "")}
                className="h-3.5 w-3.5 border-gray-300 text-blue-700 focus:ring-blue-600"
              />
              All types
            </label>
            {jobTypes.map((type) => (
              <label
                key={type}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name="jobType"
                  value={type}
                  checked={selectedJobType === type}
                  onChange={() => onFilterChange("jobType", type)}
                  className="h-3.5 w-3.5 border-gray-300 text-blue-700 focus:ring-blue-600"
                />
                {type}
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Salary Range
          </p>
          <div className="mt-2 space-y-1.5">
            {SALARY_RANGES.map((range) => (
              <label
                key={range.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name="salary"
                  value={range.value}
                  checked={selectedSalary === range.value}
                  onChange={() => onFilterChange("salary", range.value)}
                  className="h-3.5 w-3.5 border-gray-300 text-blue-700 focus:ring-blue-600"
                />
                {range.label}
              </label>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
