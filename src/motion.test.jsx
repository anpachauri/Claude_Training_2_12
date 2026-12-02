import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { CountUp } from './ui.jsx';

describe('CountUp', () => {
  afterEach(() => { delete window.matchMedia; });

  it('starts at 0 and settles on the value when motion is allowed', async () => {
    window.matchMedia = () => ({ matches: false });
    render(<span data-testid="n"><CountUp value={94} decimals={1} /></span>);
    expect(screen.getByTestId('n').textContent).toBe('0.0');
    await waitFor(() => expect(screen.getByTestId('n').textContent).toBe('94.0'), { timeout: 2000 });
  });

  it('shows the final value immediately under reduced motion', () => {
    window.matchMedia = () => ({ matches: true });
    render(<span data-testid="n"><CountUp value={94} decimals={1} /></span>);
    expect(screen.getByTestId('n').textContent).toBe('94.0');
  });
});
