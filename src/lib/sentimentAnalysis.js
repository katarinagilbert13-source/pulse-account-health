/**
 * Very light keyword mining over support-ticket text.
 *
 * Not a language model — it counts words in tickets that have already been
 * tagged positive or negative, strips filler, and surfaces the terms that
 * come up most. Useful for spotting themes ("deliverability", "sync") that
 * no single ticket makes obvious.
 */

const STOPWORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "any", "can", "had",
  "her", "was", "one", "our", "out", "day", "get", "has", "him", "his", "how",
  "its", "new", "now", "old", "see", "two", "way", "who", "boy", "did", "she",
  "use", "will", "with", "this", "that", "from", "they", "been", "have", "were",
  "said", "each", "which", "their", "would", "there", "what", "about", "when",
  "very", "just", "than", "them", "then", "some", "into", "only", "over",
  "also", "back", "even", "still", "after", "before", "being", "could",
  "should", "since", "while", "again", "where", "these", "those", "your",
  "ours", "because", "under", "through",
  // Domain filler — true of nearly every ticket, so it tells us nothing.
  "account", "platform", "system", "team", "customer", "support", "ticket",
  "issue", "please", "thanks", "hello", "help", "need", "want", "using",
  "used", "user", "users", "week", "month", "time", "days",
]);

/** Split text into lowercase words of 4+ characters, minus stopwords. */
function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));
}

function topWords(tickets, limit) {
  const counts = new Map();

  for (const ticket of tickets) {
    // Count each word once per ticket, so one ranty ticket can't dominate.
    for (const word of new Set(tokenize(ticket.description))) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
}

/**
 * @param {Array} tickets - tickets with `description` and `sentiment`
 * @param {number} limit - how many words to return per sentiment
 * @returns {{positive: Array, negative: Array, counts: object}}
 */
export function analyzeSentimentWords(tickets = [], limit = 10) {
  const positive = tickets.filter((t) => t.sentiment === "positive");
  const negative = tickets.filter((t) => t.sentiment === "negative");
  const neutral = tickets.filter((t) => t.sentiment === "neutral");

  return {
    positive: topWords(positive, limit),
    negative: topWords(negative, limit),
    counts: {
      positive: positive.length,
      negative: negative.length,
      neutral: neutral.length,
      total: tickets.length,
    },
  };
}
