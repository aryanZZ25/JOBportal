import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Briefcase, ChevronDown, LogOut, Menu, Shield, User, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { extractErrorMessage } from "../../utils/formatters";
import Button from "../common/Button";

function navLinkClass({ isActive }) {
  return `text-sm font-medium transition-colors ${
    isActive ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
  }`;
}

/**
 * Top navigation bar with role-aware navigation and account menu.
 */
export default function Navbar() {
  const { user, isAuthenticated, isStudent, isRecruiter, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    try {
      await logout();
      toast.success("Signed out successfully.");
      navigate("/login");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Failed to sign out."));
    }
  };

  const navItems = isAdmin
    ? [
        { to: "/admin", label: "Admin Overview", end: true },
        { to: "/admin/users", label: "Users" },
        { to: "/admin/jobs", label: "Jobs" },
        { to: "/admin/companies", label: "Companies" },
        { to: "/jobs", label: "Browse Site" },
      ]
    : isRecruiter
      ? [
          { to: "/recruiter/jobs", label: "Dashboard" },
          { to: "/recruiter/companies", label: "Companies" },
          { to: "/recruiter/jobs/new", label: "Post a Job" },
          { to: "/jobs", label: "Browse Jobs" },
        ]
      : [
          { to: "/", label: "Home", end: true },
          { to: "/jobs", label: "Jobs" },
          ...(isStudent ? [{ to: "/applications", label: "My Applications" }] : []),
        ];

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 text-gray-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-700 text-white">
              <Briefcase className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Job<span className="text-blue-700">Portal</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                  {(user?.fullname || user?.email || "U").charAt(0).toUpperCase()}
                </span>
                <span className="max-w-36 truncate">{user?.fullname || user?.email}</span>
                <ChevronDown className="h-4 w-4 text-gray-400" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-56 rounded-md border border-gray-200 bg-white py-1 shadow-sm"
                >
                  <div className="border-b border-gray-100 px-3.5 py-2.5">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {user?.fullname || "Account"}
                    </p>
                    <p className="truncate text-xs text-gray-500">{user?.email}</p>
                    <span className="mt-1 inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium capitalize text-gray-600">
                      {user?.role === "student"
                        ? "Job Seeker"
                        : user?.role === "admin"
                          ? "Admin"
                          : "Recruiter"}
                    </span>
                  </div>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Shield className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      Admin Dashboard
                    </Link>
                  )}

                  {isStudent && (
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <User className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      Profile &amp; Resume
                    </Link>
                  )}

                  {isRecruiter && (
                    <Link
                      to="/recruiter/jobs"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Briefcase className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      Recruiter Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-red-600 hover:bg-gray-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 border-t border-gray-200 pt-3">
            {!isAuthenticated ? (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="px-3 py-1.5">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.fullname || user?.email}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                {isStudent && (
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Profile &amp; Resume
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-gray-50"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
