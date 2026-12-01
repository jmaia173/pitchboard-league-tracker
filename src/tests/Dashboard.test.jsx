import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthContext } from '../contexts/AuthContext';
import Dashboard from '../pages/Dashboard';

// The child components have their own tests; stub them to test role gating only.
vi.mock('../components/ReportForm', () => ({
  default: () => <p>ReportForm stub</p>,
}));
vi.mock('../components/ReportsPanel', () => ({
  default: ({ isAdmin }) => <p>ReportsPanel stub admin:{String(isAdmin)}</p>,
}));

function renderDashboard(role) {
  const user = { name: 'Test User', email: 't@example.com', role };
  render(
    <AuthContext.Provider value={{ user, token: 'tok' }}>
      <Dashboard />
    </AuthContext.Provider>
  );
}

describe('Dashboard', () => {
  it('shows only the welcome card to fans', () => {
    renderDashboard('fan');
    expect(screen.getByText('Welcome, Test User')).toBeInTheDocument();
    expect(screen.getByText('Role: fan')).toBeInTheDocument();
    expect(screen.queryByText('ReportForm stub')).not.toBeInTheDocument();
    expect(screen.queryByText(/ReportsPanel stub/)).not.toBeInTheDocument();
  });

  it('shows the report form and own reports to coaches', () => {
    renderDashboard('coach');
    expect(screen.getByText('ReportForm stub')).toBeInTheDocument();
    expect(screen.getByText('ReportsPanel stub admin:false')).toBeInTheDocument();
  });

  it('shows the review queue but no report form to admins', () => {
    renderDashboard('admin');
    expect(screen.queryByText('ReportForm stub')).not.toBeInTheDocument();
    expect(screen.getByText('ReportsPanel stub admin:true')).toBeInTheDocument();
  });
});
