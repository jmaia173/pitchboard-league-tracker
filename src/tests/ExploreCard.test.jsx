import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ExploreCard from '../components/ExploreCard';

const base = { strTeam: 'Lions', strLeague: 'Premier', strCountry: 'England' };

describe('ExploreCard', () => {
  it('renders team details and an https badge', () => {
    render(<ExploreCard team={{ ...base, strBadge: 'https://example.com/b.png', strStadium: 'Den' }} />);
    expect(screen.getByRole('heading', { name: 'Lions' })).toBeInTheDocument();
    expect(screen.getByText('Premier · England')).toBeInTheDocument();
    expect(screen.getByText('Stadium: Den')).toBeInTheDocument();
    expect(screen.getByAltText('Lions badge')).toHaveAttribute('src', 'https://example.com/b.png');
  });

  it('falls back to strTeamBadge', () => {
    render(<ExploreCard team={{ ...base, strTeamBadge: 'https://example.com/t.png' }} />);
    expect(screen.getByAltText('Lions badge')).toBeInTheDocument();
  });

  it('refuses unsafe or non-https badge URLs', () => {
    for (const bad of ['javascript:alert(1)', 'data:image/png;base64,AAAA', 'http://example.com/b.png', 'not a url']) {
      const { unmount } = render(<ExploreCard team={{ ...base, strBadge: bad }} />);
      expect(screen.queryByAltText('Lions badge')).not.toBeInTheDocument();
      unmount();
    }
  });

  it('renders without a badge', () => {
    render(<ExploreCard team={base} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
