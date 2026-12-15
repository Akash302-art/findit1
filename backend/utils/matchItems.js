const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'with',
  'is', 'was', 'it', 'my', 'near', 'by', 'from', 'found', 'lost', 'item',
]);

function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function scoreKeywordOverlap(textA, textB) {
  const wordsA = new Set(tokenize(textA));
  const wordsB = new Set(tokenize(textB));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let overlap = 0;
  for (const word of wordsA) {
    if (wordsB.has(word)) {
      overlap += 1;
    }
  }

  if (overlap === 0) return 0;
  const union = new Set([...wordsA, ...wordsB]).size;
  return Math.round((overlap / union) * 35 + Math.min(overlap * 4, 10));
}

function scoreLocation(locA, locB) {
  const a = (locA || '').trim().toLowerCase();
  const b = (locB || '').trim().toLowerCase();
  if (!a || !b) return 0;
  if (a === b) return 15;
  if (a.includes(b) || b.includes(a)) return 12;

  const wordsA = new Set(tokenize(a));
  const wordsB = new Set(tokenize(b));
  let shared = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) shared += 1;
  }
  return shared > 0 ? Math.min(shared * 6, 10) : 0;
}

function scoreDateCloseness(dateA, dateB) {
  if (!dateA || !dateB) return 0;
  const diffDays = Math.abs(new Date(dateA) - new Date(dateB)) / (1000 * 60 * 60 * 24);
  if (diffDays <= 2) return 15;
  if (diffDays <= 7) return 10;
  if (diffDays <= 14) return 5;
  return 0;
}

/**
 * Computes rule-based match score (0-100) between a target item and candidate items
 * of the opposite type (lost vs found).
 */
function findPossibleMatches(targetItem, candidates) {
  const targetText = `${targetItem.itemName} ${targetItem.description}`;

  const scored = candidates
    .map((candidate) => {
      let score = 0;
      const reasons = [];

      if (candidate.category === targetItem.category) {
        score += 35;
        reasons.push('Same category');
      }

      const keywordScore = Math.min(
        scoreKeywordOverlap(targetText, `${candidate.itemName} ${candidate.description}`),
        35
      );
      if (keywordScore > 0) {
        score += keywordScore;
        reasons.push('Similar name/description');
      }

      const locationScore = scoreLocation(targetItem.location, candidate.location);
      if (locationScore > 0) {
        score += locationScore;
        reasons.push('Close location');
      }

      const dateScore = scoreDateCloseness(targetItem.date, candidate.date);
      if (dateScore > 0) {
        score += dateScore;
        reasons.push('Close date');
      }

      const clampedScore = Math.min(score, 100);

      return {
        _id: candidate._id,
        itemName: candidate.itemName,
        category: candidate.category,
        description: candidate.description,
        location: candidate.location,
        date: candidate.date,
        image: candidate.image,
        type: candidate.type,
        status: candidate.status,
        createdAt: candidate.createdAt,
        score: clampedScore,
        matchReasons: reasons,
        label: 'Possible Match',
      };
    })
    .filter((entry) => entry.score >= 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return scored;
}

module.exports = { findPossibleMatches };
