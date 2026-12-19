import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getCompanyById, updateCompany } from "../../services/companyService";
import { extractErrorMessage } from "../../utils/formatters";
import { validateOptionalUrl, validateRequired } from "../../utils/validators";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Textarea from "../../components/common/Textarea";
import { ErrorState, LoadingState } from "../../components/common/StateViews";

/**
 * Recruiter page for editing an existing company's details.
 */
export default function CompanyEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    location: "",
    website: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getCompanyById(id);
      const company = data?.company || {};
      setForm({
        name: company.name || "",
        location: company.location || "",
        website: company.website || "",
        description: company.description || "",
      });
    } catch (err) {
      setLoadError(extractErrorMessage(err, "Unable to load company details."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
    setServerError("");
  };

  const validate = () => {
    const nextErrors = {
      name: validateRequired(form.name, "Company name"),
      location: validateRequired(form.location, "Location"),
      website: validateOptionalUrl(form.website),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setServerError("");
    try {
      const res = await updateCompany(id, {
        name: form.name.trim(),
        location: form.location.trim(),
        website: form.website.trim(),
        description: form.description.trim(),
      });
      toast.success(res?.message || "Company updated.");
      navigate("/recruiter/companies");
    } catch (err) {
      const msg = extractErrorMessage(err, "Unable to update company.");
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading company details..." />;

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link
          to="/recruiter/companies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to companies
        </Link>
        <ErrorState message={loadError} onRetry={loadCompany} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/recruiter/companies"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to companies
      </Link>

      <Card className="p-6">
        <div className="mb-5">
          <h1 className="text-xl font-semibold text-gray-900">Edit company</h1>
          <p className="mt-1 text-sm text-gray-600">
            Update company details visible on your job listings.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Company name"
            name="name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            required
          />

          <Input
            label="Location"
            name="location"
            placeholder="San Francisco, CA / Remote"
            value={form.location}
            onChange={handleChange}
            error={errors.location}
            required
          />

          <Input
            label="Website"
            name="website"
            type="url"
            placeholder="https://company.com"
            value={form.website}
            onChange={handleChange}
            error={errors.website}
          />

          <Textarea
            label="Description"
            name="description"
            rows={4}
            placeholder="Overview of your company, product, and team."
            value={form.description}
            onChange={handleChange}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Link to="/recruiter/companies">
              <Button variant="outline" disabled={saving}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
