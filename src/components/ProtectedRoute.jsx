import PropTypes from 'prop-types';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

// Guards child routes. Logged-out users are redirected to /login and returned
// to the page they wanted afterwards. If allowedRoles is given, other roles
// see an access-denied message. (The server still enforces roles; this is UX only.)
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="status error" role="alert">
        <h1>Access denied</h1>
        <p>Your account does not have permission to view this page.</p>
      </div>
    );
  }

  return <Outlet />;
}

ProtectedRoute.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
};
