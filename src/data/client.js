/**
 * The data layer — the one file to change if you ever move off seed data.
 *
 * Every function here is async and returns plain objects, deliberately mirroring
 * the shape of a real backend call. Swapping in Supabase (or anything else)
 * means rewriting the bodies of these functions and nothing else: no component
 * or page imports the seed data directly.
 *
 * Writes (flagging a ticket, adding a note) are held in memory and mirrored to
 * localStorage, so your changes survive a refresh but never leave the browser.
 */

import { SEED, CURRENT_USER } from "./seed";

const STORAGE_KEY = "pulse.local-overrides.v1";

/** User edits layered on top of the seed data. */
let overrides = { flags: {}, notes: [], deletedNotes: [] };

function loadOverrides() {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) overrides = { flags: {}, notes: [], deletedNotes: [], ...JSON.parse(raw) };
  } catch {
    // Corrupt or unavailable storage is not worth crashing over.
    overrides = { flags: {}, notes: [], deletedNotes: [] };
  }
}

function saveOverrides() {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Private browsing / quota — fine, changes just won't persist.
  }
}

loadOverrides();

/** Resolve to a value on the next tick, so callers behave like they would with a real API. */
function resolve(value) {
  return Promise.resolve(structuredClone(value));
}

function withFlags(ticket) {
  const override = overrides.flags[ticket.id];
  return override === undefined ? ticket : { ...ticket, flagged: override };
}

function currentNotes() {
  const seeded = SEED.notes.filter((n) => !overrides.deletedNotes.includes(n.id));
  return [...seeded, ...overrides.notes];
}

export const db = {
  accounts: {
    /** All accounts, newest signup first. */
    async list() {
      return resolve(
        [...SEED.accounts].sort(
          (a, b) => new Date(b.signed_up_at) - new Date(a.signed_up_at)
        )
      );
    },
    async get(id) {
      const account = SEED.accounts.find((a) => a.id === id);
      if (!account) throw new Error(`Account not found: ${id}`);
      return resolve(account);
    },
  },

  usageSignals: {
    /** Every signal row, oldest period first. */
    async list() {
      return resolve(
        [...SEED.usageSignals].sort(
          (a, b) => new Date(a.period_date) - new Date(b.period_date)
        )
      );
    },
    async listByAccount(accountId) {
      const rows = SEED.usageSignals
        .filter((s) => s.account_id === accountId)
        .sort((a, b) => new Date(a.period_date) - new Date(b.period_date));
      return resolve(rows);
    },
  },

  supportTickets: {
    /** Every ticket, newest first, with local flag overrides applied. */
    async list() {
      const rows = SEED.supportTickets
        .map(withFlags)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return resolve(rows);
    },
    async listByAccount(accountId) {
      const rows = SEED.supportTickets
        .filter((t) => t.account_id === accountId)
        .map(withFlags)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return resolve(rows);
    },
    /** Flag or unflag a ticket. Persisted locally only. */
    async setFlag(ticketId, flagged) {
      overrides.flags[ticketId] = Boolean(flagged);
      saveOverrides();
      return resolve({ id: ticketId, flagged: Boolean(flagged) });
    },
  },

  productSubscriptions: {
    /** An account's modules, heaviest usage first. */
    async listByAccount(accountId) {
      const rows = SEED.productSubscriptions
        .filter((s) => s.account_id === accountId)
        .sort((a, b) => b.usage_pct - a.usage_pct);
      return resolve(rows);
    },
  },

  notes: {
    async listByAccount(accountId) {
      const rows = currentNotes()
        .filter((n) => n.account_id === accountId)
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      return resolve(rows);
    },
    async create({ account_id, text, author_name }) {
      const note = {
        id: `note_local_${Date.now()}`,
        account_id,
        text,
        author_name: author_name || CURRENT_USER.full_name,
        created_date: new Date().toISOString().slice(0, 10),
      };
      overrides.notes.push(note);
      saveOverrides();
      return resolve(note);
    },
    async remove(noteId) {
      overrides.notes = overrides.notes.filter((n) => n.id !== noteId);
      if (!overrides.deletedNotes.includes(noteId)) {
        overrides.deletedNotes.push(noteId);
      }
      saveOverrides();
      return resolve({ id: noteId });
    },
  },

  auth: {
    /** Who you are. With no auth layer, this is a fixed identity from the seed. */
    async me() {
      return resolve(CURRENT_USER);
    },
  },
};

/** Group an array of rows by a key, e.g. groupBy(signals, "account_id"). */
export function groupBy(rows, key) {
  return rows.reduce((acc, row) => {
    (acc[row[key]] ||= []).push(row);
    return acc;
  }, {});
}
