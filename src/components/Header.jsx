import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/teams', label: 'Teams' },
  { to: '/fixtures', label: 'Fixtures' },
  { to: '/stats', label: 'Stats' },
  { to: '/explore', label: 'Explore' },
];

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          Pitchboard
        </NavLink>
        <nav aria-label="Main navigation">
          <ul className="nav-list">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={navClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            {isAuthenticated ? (
              <>
                <li>
                  <NavLink to="/dashboard" className={navClass}>
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-user">{user.name}</li>
                <li>
                  <button type="button" className="btn" onClick={logout}>
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink to="/login" className={navClass}>
                    Log in
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/register" className={navClass}>
                    Register
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
