import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

// Show the cold-start hint only if loading takes a while, so fast loads stay clean.
const SLOW_AFTER_MS = 4000;

export default function Loading({ message = 'Loading...' }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timerId = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timerId);
  }, []);

  return (
    <div className="status" role="status">
      <p>{message}</p>
      {slow && (
        <p className="muted">
          Waking up the server. The free tier can take up to 30 seconds to start.
        </p>
      )}
    </div>
  );
}

Loading.propTypes = {
  message: PropTypes.string,
};
