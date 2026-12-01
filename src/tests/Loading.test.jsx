import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import Loading from '../components/Loading';

afterEach(() => vi.useRealTimers());

describe('Loading', () => {
  it('shows the message without the cold-start hint at first', () => {
    render(<Loading message="Loading teams..." />);
    expect(screen.getByText('Loading teams...')).toBeInTheDocument();
    expect(screen.queryByText(/Waking up the server/)).not.toBeInTheDocument();
  });

  it('shows the cold-start hint after a few seconds', () => {
    vi.useFakeTimers();
    render(<Loading />);
    act(() => {
      vi.advanceTimersByTime(4100);
    });
    expect(screen.getByText(/Waking up the server/)).toBeInTheDocument();
  });
});
