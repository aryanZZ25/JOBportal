import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Card from "../common/Card";

/**
 * Guards routes requiring authentication and optional role membership.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <Card className="mx-auto max-w-lg p-6 text-center">
        <h1 className="text-base font-semibold text-gray-900">Access restricted</h1>
        <p className="mt-1.5 text-sm text-gray-600">
          Your account role does not have permission to view this page.
        </p>
      </Card>
    );
  }

  return children;
}
