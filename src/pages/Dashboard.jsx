import { useState } from 'react';
import { useAuth } from '../contexts/useAuth';
import ReportForm from '../components/ReportForm';
import ReportsPanel from '../components/ReportsPanel';

const ROLE_DESCRIPTIONS = {
  admin: 'You can review and approve game reports from coaches.',
  coach: 'You can report game results. An admin approves them before they count.',
  fan: 'You can follow teams and browse standings, fixtures, and stats.',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const isAdmin = user.role === 'admin';
  const isCoach = user.role === 'coach';

  return (
    <>
      <h1>Dashboard</h1>
      <section className="card">
        <h2>Welcome, {user.name}</h2>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
        <p className="muted">{ROLE_DESCRIPTIONS[user.role]}</p>
      </section>
      {isCoach && <ReportForm onSubmitted={() => setRefreshKey((k) => k + 1)} />}
      {(isAdmin || isCoach) && (
        <ReportsPanel isAdmin={isAdmin} refreshKey={refreshKey} />
      )}
    </>
  );
}
