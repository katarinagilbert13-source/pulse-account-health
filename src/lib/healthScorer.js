/**
 * Account health scoring.
 *
 * Turns raw product-usage signals and support tickets into a single 0-100
 * score, a band, the human-readable reasons behind the score, and a
 * suggested next action for the CSM.
 *
 * The scoring is deliberately transparent rather than clever: every account
 * starts at 100 and loses points for specific, explainable problems. If you
 * want to retune the model, the weights are all in PENALTIES below.
 */

/** Score thresholds. A score >= the value lands in that band. */
export const BAND_THRESHOLDS = {
  healthy: 80,
  watch: 50,
};

/** Presentation metadata for each band. */
const BAND_INFO = {
  healthy: {
    band: "healthy",
    label: "Healthy",
    description: "No action needed",
    range: "80-100",
    textClass: "text-emerald-700",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-200",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  watch: {
    band: "watch",
    label: "Watch",
    description: "Worth a proactive check-in",
    range: "50-79",
    textClass: "text-amber-700",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-200",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  "at-risk": {
    band: "at-risk",
    label: "At risk",
    description: "Churn risk — contact soon",
    range: "0-49",
    textClass: "text-rose-700",
    bgClass: "bg-rose-50",
    borderClass: "border-rose-200",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

/**
 * How many points each problem can cost, at most.
 * Keeping the caps here means no single signal can tank a score on its own.
 */
const PENALTIES = {
  loginDecline: { perPercent: 0.6, max: 30 },
  featureDecline: { perPercent: 0.4, max: 20 },
  ticketVolume: { threshold: 3, perTicket: 4, max: 20 },
  negativeSentiment: { perTicket: 6, max: 24 },
  lowLoginActivity: { threshold: 20, points: 10 },
  lowFeatureAdoption: { threshold: 3, points: 8 },
};

/** Look up display info for a band, falling back to "watch" if unknown. */
export function getBandInfo(band) {
  return BAND_INFO[band] || BAND_INFO.watch;
}

/** Map a numeric score to its band key. */
export function bandForScore(score) {
  if (score >= BAND_THRESHOLDS.healthy) return "healthy";
  if (score >= BAND_THRESHOLDS.watch) return "watch";
  return "at-risk";
}

/** Percentage change from `before` to `after`, guarding divide-by-zero. */
function percentChange(before, after) {
  if (!before) return after > 0 ? 100 : 0;
  return Math.round(((after - before) / before) * 100);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Compute health for one account.
 *
 * @param {object} account - the account record
 * @param {Array} signals - that account's UsageSignal rows, any order
 * @param {Array} tickets - that account's SupportTicket rows, any order
 * @returns {object} score, band, reasons, suggestedAction, trends, signalHistory
 */
export function computeAccountHealth(account, signals = [], tickets = []) {
  // Oldest first, so "recent" is always the last element.
  const history = [...signals].sort(
    (a, b) => new Date(a.period_date) - new Date(b.period_date)
  );

  const recent = history[history.length - 1] || null;
  const prior = history[history.length - 2] || null;

  const loginsRecent = recent?.logins ?? 0;
  const loginsPrior = prior?.logins ?? 0;
  const featuresRecent = recent?.features_used ?? 0;
  const featuresPrior = prior?.features_used ?? 0;
  const ticketsRecent = recent?.support_tickets ?? 0;

  const loginTrend = percentChange(loginsPrior, loginsRecent);
  const featureTrend = percentChange(featuresPrior, featuresRecent);

  // Negative tickets in the last 90 days — the window a CSM actually cares about.
  const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
  const recentTickets = tickets.filter(
    (t) => new Date(t.created_at).getTime() >= ninetyDaysAgo
  );
  const negativeTickets = recentTickets.filter(
    (t) => t.sentiment === "negative"
  ).length;

  let score = 100;
  const reasons = [];

  if (!history.length) {
    // No telemetry at all is itself a red flag, but we can't diagnose why.
    return {
      score: 50,
      band: "watch",
      reasons: [
        { type: "no-data", text: "No usage data recorded for this account yet" },
      ],
      suggestedAction:
        "Check the integration is reporting usage — we're flying blind on this account.",
      trends: {
        loginTrend: 0,
        featureTrend: 0,
        loginsRecent: 0,
        featuresRecent: 0,
        ticketsRecent: 0,
        negativeTickets,
      },
      signalHistory: [],
    };
  }

  // 1. Are people logging in less than they used to?
  if (loginTrend < 0 && prior) {
    const penalty = Math.min(
      PENALTIES.loginDecline.max,
      Math.round(Math.abs(loginTrend) * PENALTIES.loginDecline.perPercent)
    );
    score -= penalty;
    reasons.push({
      type: "login-decline",
      text: `Logins down ${Math.abs(loginTrend)}% vs prior month`,
      weight: penalty,
    });
  }

  // 2. Are they using less of the product than they used to?
  if (featureTrend < 0 && prior) {
    const penalty = Math.min(
      PENALTIES.featureDecline.max,
      Math.round(Math.abs(featureTrend) * PENALTIES.featureDecline.perPercent)
    );
    score -= penalty;
    reasons.push({
      type: "feature-decline",
      text: `Feature usage down ${Math.abs(featureTrend)}% vs prior month`,
      weight: penalty,
    });
  }

  // 3. Are they raising an unusual number of tickets?
  if (ticketsRecent > PENALTIES.ticketVolume.threshold) {
    const penalty = Math.min(
      PENALTIES.ticketVolume.max,
      (ticketsRecent - PENALTIES.ticketVolume.threshold) *
        PENALTIES.ticketVolume.perTicket
    );
    score -= penalty;
    reasons.push({
      type: "ticket-volume",
      text: `${ticketsRecent} support tickets last month`,
      weight: penalty,
    });
  }

  // 4. Is the tone of those tickets bad?
  if (negativeTickets > 0) {
    const penalty = Math.min(
      PENALTIES.negativeSentiment.max,
      negativeTickets * PENALTIES.negativeSentiment.perTicket
    );
    score -= penalty;
    reasons.push({
      type: "negative-sentiment",
      text: `${negativeTickets} negative-sentiment ticket${
        negativeTickets === 1 ? "" : "s"
      } in the last 90 days`,
      weight: penalty,
    });
  }

  // 5. Low absolute engagement, regardless of trend.
  if (loginsRecent < PENALTIES.lowLoginActivity.threshold) {
    score -= PENALTIES.lowLoginActivity.points;
    reasons.push({
      type: "low-login-activity",
      text: `Only ${loginsRecent} logins last month`,
      weight: PENALTIES.lowLoginActivity.points,
    });
  }

  if (featuresRecent < PENALTIES.lowFeatureAdoption.threshold) {
    score -= PENALTIES.lowFeatureAdoption.points;
    reasons.push({
      type: "low-feature-adoption",
      text: `Using only ${featuresRecent} feature${
        featuresRecent === 1 ? "" : "s"
      } — low adoption`,
      weight: PENALTIES.lowFeatureAdoption.points,
    });
  }

  score = clamp(Math.round(score), 0, 100);
  const band = bandForScore(score);

  if (!reasons.length) {
    reasons.push({
      type: "stable",
      text: "Usage stable or growing, no negative signals",
    });
  }

  // Heaviest penalty drives the recommendation.
  const dominant = [...reasons].sort(
    (a, b) => (b.weight || 0) - (a.weight || 0)
  )[0];

  return {
    score,
    band,
    reasons,
    suggestedAction: suggestAction(band, dominant, account),
    trends: {
      loginTrend,
      featureTrend,
      loginsRecent,
      featuresRecent,
      ticketsRecent,
      negativeTickets,
    },
    signalHistory: history,
  };
}

/** Turn a band plus its dominant reason into something a CSM can act on. */
function suggestAction(band, dominant, account) {
  const name = account?.name || "this account";

  if (band === "healthy") {
    return `${name} is in good shape — a light-touch check-in or an upsell conversation is the best use of your time here.`;
  }

  switch (dominant?.type) {
    case "login-decline":
    case "low-login-activity":
      return `Engagement is dropping. Run a re-engagement campaign and find out whether the original champion has left ${name}.`;
    case "feature-decline":
    case "low-feature-adoption":
      return `They're using a fraction of what they pay for. Book a training session on the unused modules before renewal comes up.`;
    case "negative-sentiment":
      return `Frustration is showing in their tickets. Escalate to a senior CSM and get ahead of it with a call, not an email.`;
    case "ticket-volume":
      return `High ticket volume usually means something is genuinely broken. Loop in support for a root-cause review before the next QBR.`;
    default:
      return band === "at-risk"
        ? `Treat ${name} as a renewal risk — schedule a QBR and build a recovery plan.`
        : `Worth a proactive check-in with ${name} before signals get worse.`;
  }
}

/**
 * Score every account and return them ranked worst-first, plus the rollup
 * figures the dashboard header needs.
 */
export function buildPortfolio(accounts, signalsByAccount, ticketsByAccount) {
  const scored = accounts.map((account) => {
    const health = computeAccountHealth(
      account,
      signalsByAccount[account.id] || [],
      ticketsByAccount[account.id] || []
    );
    return { ...account, ...health };
  });

  scored.sort((a, b) => a.score - b.score);

  const counts = { healthy: 0, watch: 0, "at-risk": 0 };
  let mrrAtRisk = 0;

  for (const account of scored) {
    counts[account.band] += 1;
    if (account.band === "at-risk") mrrAtRisk += account.mrr || 0;
  }

  return {
    accounts: scored,
    counts,
    mrrAtRisk,
    total: scored.length,
    totalMrr: scored.reduce((sum, a) => sum + (a.mrr || 0), 0),
  };
}
