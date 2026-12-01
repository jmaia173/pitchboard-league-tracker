import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import DataGate from '../components/DataGate';

export default function MainLayout() {
  return (
    <>
      <Header />
      <main className="container">
        <DataGate>
          <Outlet />
        </DataGate>
      </main>
    </>
  );
}
