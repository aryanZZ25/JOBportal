import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import Button from "./Button";

/**
 * Centered loading spinner for data views.
 */
export function LoadingState({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-gray-200 bg-white px-6 py-12 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-blue-700" aria-hidden="true" />
      <p className="mt-3 text-sm text-gray-600">{message}</p>
    </div>
  );
}

/**
 * Empty state when a list returns zero results.
 */
export function EmptyState({
  title = "No results found",
  description = "There are no items to display right now.",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-gray-200 bg-white px-6 py-12 text-center">
      <Inbox className="h-8 w-8 text-gray-400" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-gray-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * Error state with retry button for failed API requests.
 */
export function ErrorState({
  title = "Unable to load data",
  message = "An unexpected error occurred.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-md border border-red-200 bg-red-50/40 px-6 py-10 text-center"
    >
      <AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />
      <h3 className="mt-2.5 text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-red-700">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}
