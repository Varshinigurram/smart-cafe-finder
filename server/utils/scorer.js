/**
 * Recommendation scorer for Study / Work / Chill modes.
 * PRD formula: rating multiplier + capped review count + price level + open-now bonus.
 * Returns scores 0–100 for each mode.
 */
function scoreCafe(cafe) {
  const rating = cafe.rating || 0;
  const reviewCount = cafe.userRatingsTotal || 0;
  const priceLevel = cafe.priceLevel != null ? cafe.priceLevel : 1;
  const openNow = cafe.openNow === true;

  // Study: rating ×20, reviews ÷100 (max 10), cheaper=quieter (3-P)×5, open now +15
  const studyRating = rating * 20;
  const studyReviews = Math.min(reviewCount / 100, 10);
  const studyPrice = (3 - Math.min(priceLevel, 3)) * 5;
  const studyOpen = openNow ? 15 : 0;
  const study = studyRating + studyReviews + studyPrice + studyOpen;

  // Work: rating ×25, reviews ÷50 (max 15), nicer=better P×3, open now +10
  const workRating = rating * 25;
  const workReviews = Math.min(reviewCount / 50, 15);
  const workPrice = Math.min(priceLevel, 3) * 3;
  const workOpen = openNow ? 10 : 0;
  const work = workRating + workReviews + workPrice + workOpen;

  // Chill: rating ×15, reviews ÷30 (max 20), vibe matters P×5, open now +20
  const chillRating = rating * 15;
  const chillReviews = Math.min(reviewCount / 30, 20);
  const chillPrice = Math.min(priceLevel, 3) * 5;
  const chillOpen = openNow ? 20 : 0;
  const chill = chillRating + chillReviews + chillPrice + chillOpen;

  return {
    study: Math.round(Math.min(Math.max(study, 0), 100)),
    work: Math.round(Math.min(Math.max(work, 0), 100)),
    chill: Math.round(Math.min(Math.max(chill, 0), 100)),
  };
}

module.exports = scoreCafe;
