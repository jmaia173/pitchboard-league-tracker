import { Link, Outlet, useMatch } from 'react-router-dom';
import Header from '../components/Header';
import DataGate from '../components/DataGate';

// Standalone layout for the /teams section: adds breadcrumb navigation.
export default function TeamsLayout() {
  const onDetail = useMatch('/teams/:teamId');

  return (
    <>
      <Header />
      <main className="container teams-layout">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true"> / </span>
          {onDetail ? (
            <>
              <Link to="/teams">Teams</Link>
              <span aria-hidden="true"> / </span>
              <span aria-current="page">Team details</span>
            </>
          ) : (
            <span aria-current="page">Teams</span>
          )}
        </nav>
        <DataGate>
          <Outlet />
        </DataGate>
      </main>
    </>
  );
}
