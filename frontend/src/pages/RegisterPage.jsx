import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage } from "../utils/formatters";
import {
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
} from "../utils/validators";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";

/**
 * Account registration page for job seekers and recruiters.
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullname: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "student",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
    setServerError("");
  };

  const validate = () => {
    const nextErrors = {
      fullname: validateRequired(form.fullname, "Full name"),
      email: validateEmail(form.email),
      phoneNumber: validatePhone(form.phoneNumber),
      password: validatePassword(form.password),
      role: validateRequired(form.role, "Account type"),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError("");
    try {
      const res = await register({
        fullname: form.fullname.trim(),
        email: form.email.trim(),
        phoneNumber: Number(form.phoneNumber.trim()),
        password: form.password,
        role: form.role,
      });
      toast.success(res?.message || "Account created. Please sign in.");
      navigate("/login");
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to create account.");
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <Card className="p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Create an account</h1>
          <p className="mt-1 text-sm text-gray-600">
            Register as a job seeker to apply or as a recruiter to post jobs.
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
            label="Full name"
            name="fullname"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            value={form.fullname}
            onChange={handleChange}
            error={errors.fullname}
            required
          />

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <Input
            label="Phone number"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            placeholder="9876543210"
            value={form.phoneNumber}
            onChange={handleChange}
            error={errors.phoneNumber}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />

          <fieldset className="space-y-1.5">
            <legend className="block text-sm font-medium text-gray-700">
              Account type <span className="text-red-600">*</span>
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "student", label: "Job Seeker" },
                { value: "recruiter", label: "Recruiter" },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                    form.role === option.value
                      ? "border-blue-700 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={form.role === option.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {errors.role && (
              <p className="text-xs text-red-600" role="alert">
                {errors.role}
              </p>
            )}
          </fieldset>

          <Button type="submit" loading={submitting} className="w-full">
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-blue-700 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
