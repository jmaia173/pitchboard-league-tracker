import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../contexts/useAuth';
import { useLeagues } from '../contexts/useLeagues';
import { approveReport, getReports, rejectReport } from '../services/api';
import Loading from './Loading';
import ErrorMessage from './ErrorMessage';
import ReportCard from './ReportCard';

export default function ReportsPanel({ isAdmin, refreshKey }) {
  const { token } = useAuth();
  const { dispatch } = useLeagues();
  const [{ reports, loading, error }, setState] = useState({
    reports: [],
    loading: true,
    error: '',
  });
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  // Reload whenever the token changes or a new report is submitted (refreshKey).
  useEffect(() => {
    let cancelled = false;
    getReports(token)
      .then((data) => {
        if (!cancelled) setState({ reports: data, loading: false, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setState({ reports: [], loading: false, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [token, refreshKey]);

  async function handleReview(report, decision) {
    setBusyId(report.id);
    setActionError('');
    try {
      const updated =
        decision === 'approve'
          ? await approveReport(token, report.id)
          : await rejectReport(token, report.id);
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)),
      }));
      if (decision === 'approve') {
        // Update the shared league data so standings and fixtures change immediately.
        dispatch({
          type: 'UPDATE_GAME',
          payload: {
            id: updated.gameId,
            homeScore: updated.homeScore,
            awayScore: updated.awayScore,
          },
        });
      }
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Loading message="Loading reports..." />;
  if (error) return <ErrorMessage message={error} />;

  function renderList(list, emptyText) {
    if (list.length === 0) return <p className="muted">{emptyText}</p>;
    return list.map((report) => (
      <ReportCard
        key={report.id}
        report={report}
        isAdmin={isAdmin}
        busy={busyId === report.id}
        onApprove={() => handleReview(report, 'approve')}
        onReject={() => handleReview(report, 'reject')}
      />
    ));
  }

  const pending = reports.filter((r) => r.status === 'pending');
  const reviewed = reports.filter((r) => r.status !== 'pending');

  return (
    <section>
      {actionError && (
        <p className="status error" role="alert">
          {actionError}
        </p>
      )}
      {isAdmin ? (
        <>
          <h2>Pending reports ({pending.length})</h2>
          {renderList(pending, 'No reports are waiting for review.')}
          <h2>Reviewed reports</h2>
          {renderList(reviewed, 'No reports have been reviewed yet.')}
        </>
      ) : (
        <>
          <h2>My reports</h2>
          {renderList(reports, 'You have not submitted any reports yet.')}
        </>
      )}
    </section>
  );
}

ReportsPanel.propTypes = {
  isAdmin: PropTypes.bool,
  refreshKey: PropTypes.number,
};
