import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-blue-700 text-white border border-blue-700 hover:bg-blue-800 hover:border-blue-800 disabled:bg-blue-400 disabled:border-blue-400",
  secondary:
    "bg-gray-100 text-gray-900 border border-gray-200 hover:bg-gray-200 disabled:opacity-50",
  outline:
    "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:opacity-50",
  danger:
    "bg-red-600 text-white border border-red-600 hover:bg-red-700 hover:border-red-700 disabled:bg-red-400 disabled:border-red-400",
  ghost:
    "bg-transparent text-gray-700 border border-transparent hover:bg-gray-100 disabled:opacity-50",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
};

/**
 * Reusable accessible button with loading state.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
