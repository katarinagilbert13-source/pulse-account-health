/**
 * Sample data for Pulse.
 *
 * Everything the app displays comes from here. It's generated deterministically
 * from a fixed seed, so the dashboard looks identical on every reload and every
 * machine — no database, no API keys, no surprises in screenshots.
 *
 * To make the demo tell a different story, edit ACCOUNT_PROFILES below: each
 * account's `trajectory` drives whether its usage climbs, holds steady, or
 * falls off a cliff, which in turn drives its health score.
 */

const MONTHS_OF_HISTORY = 6;

/** Small deterministic PRNG (mulberry32) so "random" data is reproducible. */
function createRandom(seed) {
  let state = seed;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OWNERS = ["Katarina Gilbert", "Tom Ashworth", "Priya Raman"];

/**
 * The book of business. `trajectory` shapes the usage curve:
 *   growing   — usage climbing, few tickets      → healthy
 *   stable    — flat usage, occasional ticket    → healthy / watch
 *   slipping  — gentle decline                   → watch
 *   declining — steep decline, angry tickets     → at risk
 *   dormant   — barely logging in at all         → at risk
 */
const ACCOUNT_PROFILES = [
  { name: "Emerald Pub Co", plan_tier: "enterprise", mrr: 4200, owner: OWNERS[0], signed_up_at: "2023-02-14", trajectory: "declining", baseLogins: 180, baseFeatures: 9 },
  { name: "Edinburgh Street Food", plan_tier: "growth", mrr: 1450, owner: OWNERS[0], signed_up_at: "2024-06-03", trajectory: "growing", baseLogins: 120, baseFeatures: 7 },
  { name: "Northern Rail Taverns", plan_tier: "enterprise", mrr: 5100, owner: OWNERS[1], signed_up_at: "2022-11-20", trajectory: "stable", baseLogins: 240, baseFeatures: 11 },
  { name: "The Copper Kettle Group", plan_tier: "growth", mrr: 1800, owner: OWNERS[0], signed_up_at: "2024-01-09", trajectory: "slipping", baseLogins: 95, baseFeatures: 6 },
  { name: "Harbour & Vine", plan_tier: "starter", mrr: 390, owner: OWNERS[2], signed_up_at: "2025-03-27", trajectory: "dormant", baseLogins: 42, baseFeatures: 3 },
  { name: "Glasshouse Hotels", plan_tier: "enterprise", mrr: 6350, owner: OWNERS[1], signed_up_at: "2022-05-16", trajectory: "growing", baseLogins: 310, baseFeatures: 12 },
  { name: "Bramble & Oak", plan_tier: "growth", mrr: 1250, owner: OWNERS[0], signed_up_at: "2024-09-11", trajectory: "declining", baseLogins: 88, baseFeatures: 5 },
  { name: "Seaside Leisure Ltd", plan_tier: "growth", mrr: 2100, owner: OWNERS[2], signed_up_at: "2023-08-02", trajectory: "stable", baseLogins: 155, baseFeatures: 8 },
  { name: "Kiln & Barrel", plan_tier: "starter", mrr: 450, owner: OWNERS[1], signed_up_at: "2025-01-22", trajectory: "slipping", baseLogins: 55, baseFeatures: 4 },
  { name: "Ravensworth Inns", plan_tier: "enterprise", mrr: 3900, owner: OWNERS[0], signed_up_at: "2023-04-18", trajectory: "declining", baseLogins: 165, baseFeatures: 10 },
  { name: "Two Rivers Coffee", plan_tier: "starter", mrr: 320, owner: OWNERS[2], signed_up_at: "2025-05-30", trajectory: "growing", baseLogins: 61, baseFeatures: 4 },
  { name: "The Salt House", plan_tier: "growth", mrr: 1600, owner: OWNERS[1], signed_up_at: "2024-03-14", trajectory: "stable", baseLogins: 130, baseFeatures: 7 },
  { name: "Peacock Hospitality", plan_tier: "enterprise", mrr: 4750, owner: OWNERS[0], signed_up_at: "2022-09-05", trajectory: "dormant", baseLogins: 205, baseFeatures: 11 },
  { name: "Willow Court Venues", plan_tier: "growth", mrr: 1375, owner: OWNERS[2], signed_up_at: "2024-11-08", trajectory: "slipping", baseLogins: 102, baseFeatures: 6 },
];

/** Month-over-month multiplier and ticket pressure for each trajectory. */
const TRAJECTORY = {
  growing: { drift: 0.06, ticketRate: 0.8, negativeOdds: 0.12 },
  stable: { drift: 0.0, ticketRate: 1.4, negativeOdds: 0.2 },
  slipping: { drift: -0.07, ticketRate: 2.2, negativeOdds: 0.38 },
  declining: { drift: -0.18, ticketRate: 3.8, negativeOdds: 0.62 },
  dormant: { drift: -0.3, ticketRate: 2.6, negativeOdds: 0.55 },
};

const MODULES = [
  "WiFi Marketing",
  "Reviews",
  "Bookings",
  "Email Campaigns",
  "Gift Cards",
  "Loyalty",
];

const TICKET_TEMPLATES = {
  negative: [
    { topic: "Email deliverability", description: "Campaigns are landing in spam again, this is the third month running and it is costing us bookings." },
    { topic: "Booking sync", description: "Bookings are not syncing to our diary, staff are double booking tables and guests are complaining." },
    { topic: "WiFi portal", description: "The captive portal keeps timing out at our busiest sites, guests cannot connect and we look unprofessional." },
    { topic: "Reporting", description: "Reporting numbers do not reconcile with our till data, I cannot present these figures to the board." },
    { topic: "Billing", description: "We were charged for seats we do not use and nobody has come back to me after two chasers." },
    { topic: "Integration", description: "The integration broke after your last release and no one warned us it was changing." },
  ],
  neutral: [
    { topic: "Onboarding", description: "Can you confirm which venue records need updating before we launch the new site?" },
    { topic: "Reporting", description: "Looking for guidance on exporting monthly figures for our finance review." },
    { topic: "Account admin", description: "Please add two new managers to our venue and remove one who has left." },
    { topic: "Bookings", description: "Question about how cancellation windows are configured per venue." },
    { topic: "WiFi portal", description: "Wondering whether we can change the branding on the guest connection screen." },
  ],
  positive: [
    { topic: "Loyalty", description: "The loyalty rollout went brilliantly, redemption rates are well above what we expected." },
    { topic: "Email Campaigns", description: "Latest campaign was our best performing ever, thank you for the template suggestions." },
    { topic: "Reviews", description: "Review volume has doubled since we turned on automated requests, really pleased." },
    { topic: "Onboarding", description: "Training session was excellent and the managers picked it up straight away." },
    { topic: "Bookings", description: "Covers are up noticeably since we simplified the booking flow, great result." },
  ],
};

/** First day of the month, `monthsAgo` months back from today. */
function monthStart(monthsAgo) {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCMonth(date.getUTCMonth() - monthsAgo);
  return date;
}

function iso(date) {
  return date.toISOString().slice(0, 10);
}

function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

function jitter(random, spread) {
  return 1 + (random() - 0.5) * spread;
}

/** Build the whole dataset: accounts, signals, tickets, subscriptions, notes. */
function buildSeedData() {
  const random = createRandom(20260729);

  const accounts = [];
  const usageSignals = [];
  const supportTickets = [];
  const productSubscriptions = [];
  const notes = [];

  ACCOUNT_PROFILES.forEach((profile, index) => {
    const id = `acc_${String(index + 1).padStart(3, "0")}`;
    const shape = TRAJECTORY[profile.trajectory];

    accounts.push({
      id,
      name: profile.name,
      plan_tier: profile.plan_tier,
      mrr: profile.mrr,
      owner: profile.owner,
      signed_up_at: profile.signed_up_at,
      created_date: profile.signed_up_at,
    });

    // --- Usage signals: one row per month, oldest first ---
    for (let step = MONTHS_OF_HISTORY - 1; step >= 0; step -= 1) {
      const monthsElapsed = MONTHS_OF_HISTORY - 1 - step;
      const growth = Math.pow(1 + shape.drift, monthsElapsed);

      const logins = Math.max(
        1,
        Math.round(profile.baseLogins * growth * jitter(random, 0.14))
      );
      const featuresUsed = Math.max(
        1,
        Math.round(profile.baseFeatures * growth * jitter(random, 0.12))
      );
      const activeUsers = Math.max(
        1,
        Math.round(logins / (3 + random() * 2))
      );
      const ticketCount = Math.max(
        0,
        Math.round(shape.ticketRate * jitter(random, 0.9))
      );

      const periodDate = monthStart(step);

      usageSignals.push({
        id: `sig_${id}_${step}`,
        account_id: id,
        period_date: iso(periodDate),
        logins,
        active_users: activeUsers,
        features_used: featuresUsed,
        support_tickets: ticketCount,
      });

      // --- Tickets, spread through that month ---
      for (let t = 0; t < ticketCount; t += 1) {
        const roll = random();
        const sentiment =
          roll < shape.negativeOdds
            ? "negative"
            : roll < shape.negativeOdds + 0.35
              ? "neutral"
              : "positive";

        const template = pick(random, TICKET_TEMPLATES[sentiment]);
        const created = new Date(periodDate);
        created.setUTCDate(1 + Math.floor(random() * 27));

        supportTickets.push({
          id: `tkt_${id}_${step}_${t}`,
          account_id: id,
          created_at: created.toISOString(),
          sentiment,
          topic: template.topic,
          description: template.description,
          // Pre-flag a few of the angriest recent tickets.
          flagged: sentiment === "negative" && step <= 1 && random() < 0.5,
        });
      }
    }

    // --- Product subscriptions: which modules they bought, and usage against limits ---
    const moduleCount =
      profile.plan_tier === "enterprise" ? 5 : profile.plan_tier === "growth" ? 3 : 2;

    MODULES.slice(0, moduleCount).forEach((moduleName, moduleIndex) => {
      const limit = [2500, 10000, 25000][Math.floor(random() * 3)];
      const usagePct = Math.round(
        clamp(
          (profile.trajectory === "growing" ? 70 : 45) * jitter(random, 0.8),
          4,
          98
        )
      );

      productSubscriptions.push({
        id: `sub_${id}_${moduleIndex}`,
        account_id: id,
        module_name: moduleName,
        tier: profile.plan_tier === "enterprise" ? "premium" : "regular",
        usage_pct: usagePct,
        used: Math.round((limit * usagePct) / 100),
        limit,
        active: random() > 0.12,
      });
    });
  });

  // --- A couple of notes so the notes panel isn't empty on first load ---
  notes.push(
    {
      id: "note_001",
      account_id: "acc_001",
      text: "Spoke to Martin — their marketing lead left in April and nobody has picked up campaigns since. Root cause of the usage drop. Offering a training refresh for the new hire.",
      author_name: "Katarina Gilbert",
      created_date: iso(monthStart(1)),
    },
    {
      id: "note_002",
      account_id: "acc_010",
      text: "Renewal is up in 11 weeks. Finance flagged they queried the last invoice. Worth getting ahead of this before it becomes a pricing conversation.",
      author_name: "Katarina Gilbert",
      created_date: iso(monthStart(0)),
    }
  );

  return { accounts, usageSignals, supportTickets, productSubscriptions, notes };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** The current logged-in user. With no auth, this is just who the app assumes you are. */
export const CURRENT_USER = {
  id: "user_001",
  full_name: "Katarina Gilbert",
  email: "katarina.gilbert@stampede.ai",
  role: "admin",
};

export const SEED = buildSeedData();
