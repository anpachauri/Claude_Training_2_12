import React from 'react';
import { render, screen, within, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import App from './App.jsx';
import { AppProvider } from './store.jsx';

const mount = (hash) => {
  localStorage.clear(); window.location.hash = hash; window.scrollTo = () => {};
  return render(<AppProvider><App /></AppProvider>);
};
const go = async (hash) => { await act(async () => { window.location.hash = hash; await new Promise((r) => setTimeout(r, 30)); }); };
const asViewer = async (u) => {
  await u.click(document.querySelector('.user'));
  await u.click(screen.getByRole('menuitemradio', { name: /Sam Okafor/ }));
};
beforeEach(() => { cleanup(); });

describe('every route renders and the nav works', () => {
  for (const r of ['overview', 'segments', 'assignments', 'lookup', 'content', 'pause']) {
    it(r, () => {
      const errs = vi.spyOn(console, 'error').mockImplementation(() => {});
      mount('#/' + r);
      expect(document.querySelector('header.nav')).toBeTruthy();
      expect(document.querySelector('a.on').getAttribute('href')).toBe('#' + r);
      expect(errs).not.toHaveBeenCalled();
      errs.mockRestore();
    });
  }
  it('nav user name and role are separate lines', () => {
    mount('#/overview');
    expect(screen.getByText('Priya Nair')).toBeTruthy();
    expect(screen.getByText('Marketing Manager')).toBeTruthy();
  });
});

describe('role switching', () => {
  it('viewer cannot continue a pause, cannot look up', async () => {
    const u = userEvent.setup(); mount('#/pause');
    await asViewer(u);
    expect(screen.getByText('Sam Okafor')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Continue to confirm/ }).disabled).toBe(true);
    await go('#/lookup');
    expect(screen.getByRole('button', { name: /Look up/ }).disabled).toBe(true);
  });
});

describe('pause flow end to end', () => {
  it('reason -> confirm modal -> typed name -> logged -> resume', async () => {
    const u = userEvent.setup(); mount('#/pause');
    const cont = screen.getByRole('button', { name: /Continue to confirm/ });
    expect(cont.disabled).toBe(true);
    await u.type(screen.getByLabelText(/Why are you pausing/), 'short');
    expect(cont.disabled).toBe(true);
    await u.type(screen.getByLabelText(/Why are you pausing/), ' enough reason here');
    expect(cont.disabled).toBe(false);
    await u.click(cont);
    const dlg = screen.getByRole('dialog');
    const confirm = within(dlg).getByRole('button', { name: /^Pause Summer Escapes 2027/ });
    expect(confirm.disabled).toBe(true);
    await u.type(within(dlg).getByLabelText(/Type the campaign name/), 'Summer Escapes 202');
    expect(confirm.disabled).toBe(true);
    await u.type(within(dlg).getByLabelText(/Type the campaign name/), '7');
    expect(confirm.disabled).toBe(false);
    await u.click(confirm);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(/Summer Escapes 2027 is paused, and the pause is logged/)).toBeTruthy();
    await go('#/overview');
    expect(document.querySelector('[class*=paused]')).toBeTruthy();
    await go('#/pause');
    await u.click(screen.getAllByRole('button', { name: 'Resume' })[0]);
    expect(screen.getAllByText('Resumed').length).toBeGreaterThan(2);
  });
  it('Esc closes the modal and nothing is paused', async () => {
    const u = userEvent.setup(); mount('#/pause');
    await u.type(screen.getByLabelText(/Why are you pausing/), 'a perfectly fine reason');
    await u.click(screen.getByRole('button', { name: /Continue to confirm/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText(/is paused, and the pause is logged/)).toBeNull();
  });
});

describe('lookup', () => {
  it('rejects emails, finds a sample, not-found, logs each valid lookup', async () => {
    const u = userEvent.setup(); mount('#/lookup');
    const input = screen.getByLabelText('Traveller ID');
    await u.clear(input); await u.type(input, 'jane@example.com');
    await u.click(screen.getByRole('button', { name: /Look up/ }));
    expect(document.body.textContent).toMatch(/not accepted/i);
    await u.clear(input); await u.type(input, 'TRV-2B9C-1180');
    await u.click(screen.getByRole('button', { name: /Look up/ }));
    expect(document.body.textContent).toMatch(/TRV-2B9C-1180 is Booked/);
    await u.clear(input); await u.type(input, 'TRV-0000-0000');
    await u.click(screen.getByRole('button', { name: /Look up/ }));
    expect(document.body.textContent).toMatch(/TRV-0000-0000 was not found/);
    expect(document.body.textContent).toMatch(/Lookups are logged/);
    await go('#/pause');
    await u.click(screen.getByRole('tab', { name: /Traveller lookups/ }));
    expect(document.body.textContent).toMatch(/TRV-0000-0000/);
    expect(document.body.textContent).toMatch(/TRV-2B9C-1180/);
  });
});

describe('content approve', () => {
  it('manager approves the pending variant', async () => {
    const u = userEvent.setup(); mount('#/content');
    await u.click(screen.getByRole('button', { name: /Review the pending variant/ }));
    await u.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByRole('button', { name: /Review the pending variant/ }).disabled).toBe(true);
  });
  it('viewer cannot approve', async () => {
    const u = userEvent.setup(); mount('#/content');
    await asViewer(u);
    await u.click(screen.getByRole('button', { name: /Review the pending variant/ }));
    expect(screen.getByRole('button', { name: 'Approve' }).disabled).toBe(true);
  });
});

describe('segments, assignments, overview links', () => {
  it('segment select changes detail; See its assignments navigates', async () => {
    const u = userEvent.setup(); mount('#/segments');
    await u.click(screen.getByRole('button', { name: /^Booked/ }));
    expect(screen.getByText(/Who is in Booked/)).toBeTruthy();
    await u.click(screen.getByRole('button', { name: /See its assignments/ }));
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(window.location.hash).toBe('#assignments');
  });
  it('overview card opens assignments for that campaign', async () => {
    const u = userEvent.setup(); mount('#/overview');
    await u.click(screen.getByText('Frühlingssonne'));
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(window.location.hash).toBe('#assignments');
    expect(screen.getByText(/Variants in Frühlingssonne/)).toBeTruthy();
  });
});
