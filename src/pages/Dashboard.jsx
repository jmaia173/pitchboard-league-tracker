import { useAuth } from '../contexts/useAuth';

const ROLE_DESCRIPTIONS = {
  admin: 'You can manage all teams, players, games, and users.',
  coach: 'You can manage teams, players, and game results.',
  fan: 'You can follow teams and browse standings, fixtures, and stats.',
};

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <h1>Dashboard</h1>
      <section className="card">
        <h2>Welcome, {user.name}</h2>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
        <p className="muted">{ROLE_DESCRIPTIONS[user.role]}</p>
      </section>
    </>
  );
}
