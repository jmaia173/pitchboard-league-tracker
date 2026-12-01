import PropTypes from 'prop-types';
import { useLeagues } from '../contexts/useLeagues';
import Loading from './Loading';
import ErrorMessage from './ErrorMessage';

// Shows loading/error states for the league data; renders children once ready.
export default function DataGate({ children }) {
  const { loading, error, reload } = useLeagues();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  return children;
}

DataGate.propTypes = {
  children: PropTypes.node.isRequired,
};
