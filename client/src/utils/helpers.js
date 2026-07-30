/**
 * Splits text into parts, bolding the portion matching `query` (case-insensitive).
 * Returns an array of { text, isMatch } objects for rendering.
 * @param {string} text - The full string
 * @param {string} query - The search query to highlight
 * @returns {Array<{text: string, isMatch: boolean}>}
 */
export function highlightText(text, query) {
  if (!query || !text) return [{ text: text || '', isMatch: false }];
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  const lowerQuery = query.toLowerCase();
  return parts.map((part) => ({
    text: part,
    isMatch: part.toLowerCase() === lowerQuery,
  }));
}

/**
 * Returns Indian budget indicator details for a given Google price_level
 * @param {number} priceLevel 0-4
 * @returns {object} { label, range, emoji, color, colorToken }
 */
export function getPriceLabel(priceLevel) {
  const map = {
    0: { label: 'Budget-friendly', range: 'Under ₹150', emoji: '🟢', color: 'var(--brown-light)', colorToken: 'var(--brown-light)' },
    1: { label: 'Affordable',      range: '₹150 – ₹300', emoji: '🟡', color: 'var(--caramel)', colorToken: 'var(--caramel)' },
    2: { label: 'Moderate',        range: '₹300 – ₹600', emoji: '🟠', color: 'var(--gold)', colorToken: 'var(--gold)' },
    3: { label: 'Premium',         range: '₹600 – ₹1200', emoji: '🔴', color: 'var(--mahogany)', colorToken: 'var(--mahogany)' },
    4: { label: 'Fine Dining',     range: '₹1200+', emoji: '💎', color: 'var(--espresso)', colorToken: 'var(--espresso)' },
  };
  return map[priceLevel] ?? map[0];
}

/**
 * Returns a plain English explanation of the suitability of a cafe for a specific mode
 * @param {object} cafe The cafe data containing scores and attributes
 * @param {string} mode 'study', 'work', 'chill', or null
 * @returns {string} Explanation sentence
 */
export function getSuitabilityExplanation(cafe, mode) {
  if (!cafe || !cafe.scores) return "No score data available.";

  const activeMode = mode ? mode.toLowerCase() : null;

  if (activeMode === 'study') {
    const score = cafe.scores.study;
    if (score >= 80) return "Great for Study: highly rated and likely quiet with a good atmosphere.";
    if (score >= 60) return "Good for Study: generally suitable, but might get busy during peak hours.";
    if (score >= 40) return "Average for Study: busy and popular, so it may be noisy or hard to find a table.";
    return "Not ideal for Study: potentially loud or lacks the right environment for deep focus.";
  }

  if (activeMode === 'work') {
    const score = cafe.scores.work;
    if (score >= 80) return "Great for Work: highly rated, professional atmosphere, and likely has Wi-Fi.";
    if (score >= 60) return "Good for Work: suitable for laptops, though seating and power outlets may vary.";
    if (score >= 40) return "Average for Work: you can work here, but it might not have dedicated amenities.";
    return "Not ideal for Work: better suited for quick visits or socializing than working.";
  }

  if (activeMode === 'chill') {
    const score = cafe.scores.chill;
    if (score >= 80) return "Great for Chill: excellent vibes, very popular, and great aesthetic.";
    if (score >= 60) return "Good for Chill: nice atmosphere to relax with friends.";
    if (score >= 40) return "Average for Chill: standard cafe experience, nothing too special.";
    return "Not ideal for Chill: limited seating or focuses more on quick service.";
  }

  // If no mode active, summarize the best mode
  const scores = cafe.scores;
  const bestMode = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
  const bestScore = scores[bestMode];

  if (bestScore >= 80) return `Highly recommended for ${bestMode} (${bestScore}/100 score).`;
  if (bestScore >= 60) return `A solid choice for ${bestMode} (${bestScore}/100 score).`;
  return `This cafe is best for ${bestMode}, though scores are average.`;
}
