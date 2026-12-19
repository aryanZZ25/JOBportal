import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ExternalLink, MapPin, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { getCompanies, registerCompany } from "../../services/companyService";
import { extractErrorMessage, formatDate } from "../../utils/formatters";
import { validateRequired } from "../../utils/validators";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import { EmptyState, ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Recruiter companies management page.
 */
export default function CompaniesPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [nameError, setNameError] = useState("");
  const [creating, setCreating] = useState(false);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCompanies();
      const raw = data?.companies;
      const normalized = Array.isArray(raw) ? raw : raw ? [raw] : [];
      setCompanies(normalized);
    } catch (err) {
      if (err?.response?.status === 404) {
        setCompanies([]);
      } else {
        setError(extractErrorMessage(err, "Unable to load companies."));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const errMsg = validateRequired(companyName, "Company name");
    if (errMsg) {
      setNameError(errMsg);
      return;
    }

    setCreating(true);
    setNameError("");
    try {
      const res = await registerCompany({ companyName: companyName.trim() });
      toast.success(res?.message || "Company registered.");
      setModalOpen(false);
      setCompanyName("");
      if (res?.company?._id) {
        navigate(`/recruiter/companies/${res.company._id}`);
      } else {
        loadCompanies();
      }
    } catch (err) {
      const msg = extractErrorMessage(err, "Unable to register company.");
      setNameError(msg);
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  };

  const filtered = companies.filter((c) =>
    (c.name || "").toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Companies</h1>
          <p className="mt-1 text-sm text-gray-600">
            Register and maintain company profiles used on your job postings.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New company
        </Button>
      </div>

      {!loading && !error && companies.length > 0 && (
        <div className="max-w-xs">
          <Input
            label="Filter companies"
            placeholder="Search by company name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading && <LoadingState message="Loading companies..." />}

      {!loading && error && (
        <ErrorState message={error} onRetry={loadCompanies} />
      )}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title={companies.length === 0 ? "No companies registered" : "No matching companies"}
          description={
            companies.length === 0
              ? "Register your company first before posting job openings."
              : "Try clearing the filter text."
          }
          action={
            companies.length === 0 && (
              <Button size="sm" onClick={() => setModalOpen(true)}>
                Register company
              </Button>
            )
          }
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((company) => (
            <Card key={company._id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                    <h2 className="truncate text-base font-semibold text-gray-900">
                      {company.name}
                    </h2>
                  </div>
                  {company.location && (
                    <p className="flex items-center gap-1.5 text-sm text-gray-600">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                      {company.location}
                    </p>
                  )}
                </div>

                <Link to={`/recruiter/companies/${company._id}`}>
                  <Button variant="outline" size="sm">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Button>
                </Link>
              </div>

              {company.description && (
                <p className="mt-3 line-clamp-2 text-sm text-gray-600">
                  {company.description}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                <span>Added {formatDate(company.createdAt)}</span>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                  >
                    Website
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!creating) {
            setModalOpen(false);
            setNameError("");
          }
        }}
        title="Register company"
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <Input
            label="Company name"
            name="companyName"
            placeholder="Acme Corp"
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              setNameError("");
            }}
            error={nameError}
            required
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Register
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
