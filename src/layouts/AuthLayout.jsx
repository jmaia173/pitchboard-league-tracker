import { Link, Outlet } from 'react-router-dom';

// Standalone layout for /login and /register: no site header, no league data needed.
export default function AuthLayout() {
  return (
    <main className="auth-layout">
      <div className="card auth-card">
        <Link to="/" className="brand">
          Pitchboard
        </Link>
        <Outlet />
      </div>
    </main>
  );
}
