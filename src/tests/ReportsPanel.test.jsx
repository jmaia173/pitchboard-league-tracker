import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext } from '../contexts/AuthContext';
import { LeaguesContext } from '../contexts/LeaguesContext';
import ReportsPanel from '../components/ReportsPanel';
import * as api from '../services/api';

vi.mock('../services/api');

const game = {
  date: '2026-03-01',
  homeScore: 0,
  awayScore: 0,
  homeTeam: { name: 'Lions' },
  awayTeam: { name: 'Tigers' },
};

const pendingReport = {
  id: 5,
  gameId: 18,
  status: 'pending',
  homeScore: 2,
  awayScore: 1,
  notes: 'Great match',
  game,
  reporter: { name: 'Marco Rossi' },
};

const approvedReport = { ...pendingReport, id: 4, status: 'approved' };

let dispatch;

function renderPanel(isAdmin = true) {
  render(
    <AuthContext.Provider value={{ token: 'tok' }}>
      <LeaguesContext.Provider value={{ dispatch }}>
        <ReportsPanel isAdmin={isAdmin} refreshKey={0} />
      </LeaguesContext.Provider>
    </AuthContext.Provider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  dispatch = vi.fn();
});

describe('ReportsPanel (admin)', () => {
  it('splits pending and reviewed reports', async () => {
    api.getReports.mockResolvedValue([pendingReport, approvedReport]);
    renderPanel();
    expect(await screen.findByText('Pending reports (1)')).toBeInTheDocument();
    expect(api.getReports).toHaveBeenCalledWith('tok');
    expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(1);
    expect(screen.getByText('approved')).toBeInTheDocument();
  });

  it('shows empty-state messages', async () => {
    api.getReports.mockResolvedValue([]);
    renderPanel();
    expect(await screen.findByText('No reports are waiting for review.')).toBeInTheDocument();
    expect(screen.getByText('No reports have been reviewed yet.')).toBeInTheDocument();
  });

  it('approves a report and dispatches UPDATE_GAME', async () => {
    api.getReports.mockResolvedValue([pendingReport]);
    api.approveReport.mockResolvedValue({
      id: 5,
      gameId: 18,
      status: 'approved',
      homeScore: 2,
      awayScore: 1,
    });
    renderPanel();
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }));

    await waitFor(() => expect(screen.getByText('Pending reports (0)')).toBeInTheDocument());
    expect(api.approveReport).toHaveBeenCalledWith('tok', 5);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_GAME',
      payload: { id: 18, homeScore: 2, awayScore: 1 },
    });
    expect(screen.getByText('approved')).toBeInTheDocument();
  });

  it('rejects a report without touching league data', async () => {
    api.getReports.mockResolvedValue([pendingReport]);
    api.rejectReport.mockResolvedValue({ id: 5, gameId: 18, status: 'rejected' });
    renderPanel();
    await userEvent.click(await screen.findByRole('button', { name: 'Reject' }));

    await waitFor(() => expect(screen.getByText('rejected')).toBeInTheDocument());
    expect(api.rejectReport).toHaveBeenCalledWith('tok', 5);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('shows an error when review fails (e.g. already reviewed)', async () => {
    api.getReports.mockResolvedValue([pendingReport]);
    api.approveReport.mockRejectedValue(new Error('Report already reviewed'));
    renderPanel();
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Report already reviewed');
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('shows an error when reports fail to load', async () => {
    api.getReports.mockRejectedValue(new Error('Server down'));
    renderPanel();
    expect(await screen.findByText(/Server down/)).toBeInTheDocument();
  });
});

describe('ReportsPanel (coach)', () => {
  it('shows "My reports" with no review buttons', async () => {
    api.getReports.mockResolvedValue([pendingReport]);
    renderPanel(false);
    expect(await screen.findByText('My reports')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    api.getReports.mockResolvedValue([]);
    renderPanel(false);
    expect(await screen.findByText('You have not submitted any reports yet.')).toBeInTheDocument();
  });
});
