import { Link } from "react-router-dom";

/**
 * Minimal neutral site footer.
 */
export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
        <div className="flex items-center gap-5">
          <Link to="/" className="hover:text-gray-800">
            Home
          </Link>
          <Link to="/jobs" className="hover:text-gray-800">
            Browse Jobs
          </Link>
          <Link to="/login" className="hover:text-gray-800">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
