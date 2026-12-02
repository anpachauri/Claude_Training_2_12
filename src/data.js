/* ---------- data ---------- */
export const ROLES = {
    manager: { label: 'Marketing Manager', name: 'Priya Nair', init: 'PN' },
    analyst: { label: 'Marketing Analyst', name: 'Dev Menon', init: 'DM' },
    viewer: { label: 'Viewer', name: 'Sam Okafor', init: 'SO' }
  };
export const CAMPS = [
    { id: 'summer', name: 'Summer Escapes 2027', market: 'United Kingdom, English', variants: 6, img: 'santorini', queued: 1240, live: true },
    { id: 'fruh', name: 'Frühlingssonne', market: 'Germany, German', variants: 4, img: 'wells', queued: 860, live: true },
    { id: 'lisbon', name: 'City Breaks Lisbon', market: 'France, French', variants: 3, img: 'tram', queued: 410, live: true },
    { id: 'loyal', name: 'Loyalty Upgrade Nudge', market: 'Global, English', variants: 2, img: 'clouds', live: false, starts: 'Starts 14 Dec, 08:00' },
    { id: 'autumn', name: 'Autumn Getaways', market: 'Germany, German', variants: 3, img: 'newlyn', live: false, hidden: true }
  ];
export const CAMP = function (id) { return CAMPS.filter(function (c) { return c.id === id; })[0]; };

export const HEALTH = {
    ok: {
      tone: 'ok', chip: 'All feeds on time', status: 'Everything is on time',
      h: '94% of travellers saw personalised content today. Data is fresh.',
      l: 'Four campaigns are live. Updated 12 seconds ago, refreshes every 60 seconds.',
      cov: [94.0, 4.6, 0.9, 0.5], n: '45,317 of 48,210',
      feeds: [['Source events', 'Limit 10 minutes', '2 minutes ago', 'ok', 'On time'], ['Processing', 'Limit 15 minutes', '6 minutes ago', 'ok', 'On time'], ['Activation', 'Limit 15 minutes', '4 minutes ago', 'ok', 'On time']],
      fb: [3.1, 2.4, 2.8]
    },
    delayed: {
      tone: 'warn', chip: 'Activation is delayed', status: 'Activation is delayed',
      h: 'Activation is 13 minutes late. Most travellers still see personalised content.',
      l: 'The limit is 15 minutes. Safe content is still showing, so no one sees anything broken. Watch Summer Escapes first.', asOf: '09:52 UTC', todo: 'Ask the data team why activation is delayed.',
      cov: [90.1, 8.4, 0.9, 0.6], n: '43,437 of 48,210',
      feeds: [['Source events', 'Limit 10 minutes', '3 minutes ago', 'ok', 'On time'], ['Processing', 'Limit 15 minutes', '12 minutes ago', 'ok', 'On time'], ['Activation', '13 minutes past its limit', '28 minutes ago', 'warn', 'Delayed']],
      fb: [6.8, 7.9, 7.1]
    },
    late: {
      tone: 'bad', chip: 'Processing is late', status: 'Processing is delayed',
      h: 'Processing is 31 minutes behind. 13% of travellers are seeing fallback content.',
      l: 'The limit is 15 minutes. Personalisation is stale for some travellers. Safe content is still showing, so no one sees anything broken.', asOf: '10:08 UTC', todo: 'Ask the data team why processing stopped.',
      cov: [87.0, 11.8, 0.9, 0.3], n: '41,846 of 48,210',
      feeds: [['Source events', 'Limit 10 minutes', '3 minutes ago', 'ok', 'On time'], ['Processing', '16 minutes past its limit', '31 minutes ago', 'bad', 'Late'], ['Activation', '13 minutes past its limit', '28 minutes ago', 'warn', 'Delayed']],
      fb: [14.2, 11.1, 10.4]
    }
  };

export const SEGS = [
    { id: 'booked', name: 'Booked', n: 2140, pct: 17.1, trend: [16, 15, 17, 14, 15, 13, 12], delta: 'up 3%', dir: 'up', color: 'var(--c-booked)', def: 'Booked: a confirmed booking in the last 90 days.', tier: [['Blue', 41], ['Silver', 30], ['Gold', 20], ['Platinum', 9]], trips: [['None', 6], ['1 to 2', 52], ['3 or more', 42]], dests: [['Lisbon', 22, 'tram'], ['Santorini', 17, 'santorini'], ['Puglia', 12, 'ostuni'], ['Cornwall', 8, 'newlyn']] },
    { id: 'intent', name: 'High Intent', n: 3860, pct: 30.9, trend: [22, 20, 21, 15, 13, 8, 5], delta: 'up 12%', dir: 'up', color: 'var(--c-intent)', def: 'High Intent: checkout started in the last 24 hours, or 3 or more destination views plus a date search within 7 days.', tier: [['Blue', 38], ['Silver', 29], ['Gold', 21], ['Platinum', 12]], trips: [['None', 31], ['1 to 2', 44], ['3 or more', 25]], dests: [['Lisbon', 18, 'tram'], ['Santorini', 14, 'santorini'], ['Puglia', 11, 'ostuni'], ['Cornwall', 9, 'newlyn']] },
    { id: 'explorer', name: 'Destination Explorer', n: 4975, pct: 39.9, trend: [10, 9, 12, 11, 13, 12, 14], delta: 'down 2%', dir: 'flat', color: 'var(--c-explorer)', def: 'Destination Explorer: 2 or more destination views in 14 days, no checkout started.', tier: [['Blue', 52], ['Silver', 27], ['Gold', 15], ['Platinum', 6]], trips: [['None', 48], ['1 to 2', 38], ['3 or more', 14]], dests: [['Santorini', 21, 'santorini'], ['Lisbon', 16, 'tram'], ['Cornwall', 12, 'newlyn'], ['Puglia', 9, 'ostuni']] },
    { id: 'lapsed', name: 'Lapsed', n: null, pct: 5, def: 'Lapsed: no activity in 180 days.' },
    { id: 'new', name: 'New or Unknown', n: 1505, pct: 12.1, trend: [6, 8, 10, 12, 15, 19, 22], delta: 'down 8%', dir: 'down', color: 'var(--c-new)', def: 'New or Unknown: first visit in the last 30 days, or no profile yet.', tier: [['Blue', 88], ['Silver', 9], ['Gold', 3], ['Platinum', 0]], trips: [['None', 91], ['1 to 2', 8], ['3 or more', 1]], dests: [['Lisbon', 14, 'tram'], ['Santorini', 13, 'santorini'], ['Cornwall', 10, 'newlyn'], ['Puglia', 8, 'ostuni']] }
  ];

export const VARIANTS_SEED = [
    { id: 'v1', name: 'Lisbon Escape: 3 nights', camp: 'lisbon', seg: 'High Intent', surface: 'Homepage hero', img: 'tram', status: 'approved', assign: 6214, fb: 2.1, last: '24 Nov 2026', active: '1 October to 31 December 2026', until: '31 December 2026', blurb: 'Three nights in the city of seven hills, from 349 pounds.', consent: 'Web personalisation', by: 'Priya Nair, 28 November' },
    { id: 'v2', name: 'Complete your booking', camp: 'summer', seg: 'High Intent', surface: 'Email', img: 'ostuni', status: 'approved', assign: 3408, fb: 3.0, last: '24 Nov 2026', until: '31 December 2026', blurb: 'Your trip is saved. Pick up where you left off.', consent: 'Email', by: 'Priya Nair, 24 November' },
    { id: 'v3', name: 'Upgrade to Business', camp: 'summer', seg: 'Booked', surface: 'Post-booking banner', img: 'wing', status: 'approved', assign: 1972, fb: 1.8, last: '20 Nov 2026', until: '28 February 2027', blurb: 'Add more room and a lounge pass to your booked flight.', consent: 'Web personalisation', by: 'Priya Nair, 20 November' },
    { id: 'v4', name: 'Explore Greece', camp: 'summer', seg: 'Destination Explorer', surface: 'Homepage hero', img: 'santorini', status: 'approved', assign: 5531, fb: 4.4, last: '24 Nov 2026', until: '30 September 2027', blurb: 'White walls, blue domes and long evenings by the sea.', consent: 'Web personalisation', by: 'Priya Nair, 24 November' },
    { id: 'v5', name: 'Welcome offer', camp: 'summer', seg: 'New or Unknown', surface: 'Email', img: 'berck', status: 'expiring', assign: 2927, fb: 9.6, last: '18 Nov 2026', until: '3 December 2026', blurb: 'A first-trip welcome, with 10 percent off.', consent: 'Email', by: 'Samir Qureshi, 18 November' },
    { id: 'v6', name: 'Autumn City Weekends', camp: 'lisbon', seg: 'Booked', surface: 'Homepage hero', img: 'newlyn', status: 'expired', assign: 0, fb: null, last: '2 Oct 2026', until: '2 October 2026', blurb: 'Long weekends in the cities that look best in October.', consent: 'Email', by: 'Priya Nair, 14 September' },
    { id: 'v7', name: 'Winter sun early bird', camp: 'summer', seg: 'Lapsed', surface: 'Homepage hero', img: 'clouds', status: 'draft', assign: 0, fb: null, last: 'Never approved', until: 'Not scheduled', blurb: 'Book now for February sun at last year\'s prices.', consent: 'Web personalisation', by: 'Not yet approved' },
    { id: 'v8', name: 'Sommer am Meer', camp: 'fruh', seg: 'Destination Explorer', surface: 'Email', img: 'berck', status: 'pending', assign: 0, fb: null, last: 'Waiting for review', until: '31 May 2027', blurb: 'Der Sommer beginnt am Strand. Jetzt planen.', consent: 'Email', by: 'Waiting for review' },
    { id: 'v9', name: 'Frühlingsfrische', camp: 'fruh', seg: 'High Intent', surface: 'Homepage hero', img: 'wells', status: 'approved', assign: 2380, fb: 5.2, last: '12 Nov 2026', until: '31 May 2027', blurb: 'Frische Meeresluft für ein langes Wochenende.', consent: 'Web personalisation', by: 'Priya Nair, 12 November' },
    { id: 'v10', name: 'Plan your next trip', camp: 'all', seg: 'All segments', surface: 'Post-booking banner', img: 'wing', status: 'fallback', assign: 982, fb: null, last: 'Evergreen', until: 'No end date', blurb: 'Fly somewhere new. Browse this season\'s routes.', consent: 'None needed', by: 'Evergreen content' },
    { id: 'v11', name: 'Upgrade nudge', camp: 'loyal', seg: 'Booked', surface: 'Post-booking banner', img: 'clouds', status: 'scheduled', assign: 0, fb: null, last: '30 Nov 2026', until: 'From 14 December 2026', blurb: 'You are 400 points from your next tier.', consent: 'Web personalisation', by: 'Priya Nair, 30 November' }
  ];
export const STATUS = {
    approved: ['ok', 'Approved'], expiring: ['warn', 'Expires in 31 hours'], expired: ['bad', 'Expired'], draft: ['neu', 'Draft'],
    pending: ['warn', 'Pending review'], fallback: ['neu', 'Fallback'], scheduled: ['neu', 'Scheduled']
  };

export const TRAV = {
    'TRV-7F3A-4471': {
      seg: 'High Intent', why: '3 destination-detail views for Lisbon and 1 date search, all within 7 days.', evalAt: '2026-12-02 09:37:41 UTC', evalAgo: '6 minutes ago', ago: '4 minutes ago', logged: '09:44:02 UTC',
      events: [['Date search', 'Lisbon, 12 to 15 January', '2 Dec, 09:12', 1], ['Destination detail view', 'Lisbon', '2 Dec, 08:58', 1], ['Destination detail view', 'Lisbon', '1 Dec, 21:40', 1], ['Destination detail view', 'Lisbon', '30 Nov, 19:05', 1], ['Hotel list view', 'Lisbon, supporting only, not counted by the rule', '30 Nov, 19:02', 0],
        ['Search results view', 'Flights to Lisbon', '29 Nov, 20:44', 0], ['Homepage visit', 'Direct', '29 Nov, 20:41', 0], ['Newsletter click', 'City breaks', '27 Nov, 08:15', 0], ['Homepage visit', 'Email', '27 Nov, 08:15', 0], ['Account sign-in', 'Web', '24 Nov, 18:02', 0], ['Homepage visit', 'Direct', '24 Nov, 18:01', 0]],
      surfaces: [
        { name: 'Homepage hero', state: 'selected', variant: 'Lisbon Escape: 3 nights', img: 'tram', note: 'Approved, active until 31 December 2026, targets High Intent', rej: [['Explore Greece', 'santorini', 'not used. Segment mismatch: needs Destination Explorer, traveller is High Intent.'], ['Autumn City Weekends', 'newlyn', 'not used. Active date range ended on 2 October 2026.']] },
        { name: 'Email', state: 'held', note: 'Nothing was sent. Consent is absent for the email channel, which is correct behaviour.', rej: [['Complete your booking', 'ostuni', 'not used. Consent absent for email channel.']] },
        { name: 'Post-booking banner', state: 'fallback', variant: 'Plan your next trip', img: 'wing', note: 'Evergreen fallback. No approved variant for High Intent on this surface.', rej: [] }
      ],
      consent: [['Web personalisation', true], ['Email', false]], ver: 'Segment rules v14, content set v32, decision d-9b21.'
    },
    'TRV-2B9C-1180': {
      seg: 'Booked', why: 'A confirmed booking for Santorini, made 3 days ago.', evalAt: '2026-12-02 09:35:12 UTC', evalAgo: '9 minutes ago', ago: '7 minutes ago', logged: '09:44:02 UTC',
      events: [['Booking confirmed', 'Athens to Santorini, 14 to 21 June', '29 Nov, 16:20', 1], ['Checkout completed', 'Card payment', '29 Nov, 16:19', 1], ['Checkout started', 'Santorini', '29 Nov, 16:02', 0], ['Destination detail view', 'Santorini', '29 Nov, 15:40', 0], ['Homepage visit', 'Direct', '29 Nov, 15:38', 0]],
      surfaces: [
        { name: 'Homepage hero', state: 'selected', variant: 'Explore Greece', img: 'santorini', note: 'Approved, active until 30 September 2027, serves Booked travellers as a destination reminder', rej: [['Lisbon Escape: 3 nights', 'tram', 'not used. Segment mismatch: needs High Intent.']] },
        { name: 'Email', state: 'selected', variant: 'Welcome offer', img: 'berck', note: 'Expires in 31 hours. Consent present for email.', rej: [] },
        { name: 'Post-booking banner', state: 'selected', variant: 'Upgrade to Business', img: 'wing', note: 'Approved, targets Booked travellers on the post-booking surface', rej: [] }
      ],
      consent: [['Web personalisation', true], ['Email', true]], ver: 'Segment rules v14, content set v32, decision d-4c07.'
    }
  };

export const HOURS = [65, 52, 43, 39, 37, 43, 67, 100, 128, 144, 152, 159, 150, 120, 114, 118, 146, 154, 150, 130, 113, 100, 87, 74];
export const HOUR_FB = [3, 2, 2, 2, 2, 2, 3, 4, 5, 6, 6, 7, 6, 25, 24, 25, 6, 6, 6, 6, 5, 4, 4, 3];
export const SHARE = { '': 1, summer: 0.46, fruh: 0.27, lisbon: 0.19, loyal: 0.08, all: 0.1 };

export const LOG_SEED = [
    { when: '28 Nov, 16:20', action: 'Paused', campaign: 'Autumn Getaways', who: 'Marketing Manager, Priya Nair', reason: 'Wrong price in hero variant. Fix pending upstream.' },
    { when: '24 Nov, 09:05', action: 'Resumed', campaign: 'Summer Escapes 2027', who: 'Marketing Manager, Priya Nair', reason: 'Consent feed restored and checked.' },
    { when: '24 Nov, 08:31', action: 'Paused', campaign: 'Summer Escapes 2027', who: 'Marketing Manager, Samir Qureshi', reason: 'Consent feed delayed. Pausing to be safe.' },
    { when: '12 Nov, 11:48', action: 'Resumed', campaign: 'Frühlingssonne', who: 'Marketing Manager, Priya Nair', reason: 'Approved German copy replaced the expired variant.' },
    { when: '12 Nov, 08:02', action: 'Paused', campaign: 'Frühlingssonne', who: 'Marketing Manager, Priya Nair', reason: 'Variant showed last year\'s dates.' },
    { when: '3 Nov, 14:15', action: 'Resumed', campaign: 'City Breaks Lisbon', who: 'Marketing Manager, Samir Qureshi', reason: 'Pilot start after dry run.' }
  ];
export const LOOK_SEED = [
    { when: '1 Dec, 15:42', who: 'Marketing Analyst, Dev Menon', id: 'TRV-91D0-2A5C', found: true },
    { when: '1 Dec, 15:30', who: 'Marketing Analyst, Dev Menon', id: 'TRV-91D0-2A5B', found: false },
    { when: '30 Nov, 11:07', who: 'Marketing Manager, Priya Nair', id: 'TRV-2B9C-1180', found: true }
  ];

export const ROUTES = [['overview', 'Overview'], ['segments', 'Segments'], ['assignments', 'Assignments'], ['lookup', 'Traveller lookup'], ['content', 'Content'], ['pause', 'Pause and audit']];

  