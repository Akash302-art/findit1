const Item = require('../models/Item');

const CHAT_STOP_WORDS = new Set([
  'hi', 'hello', 'hey', 'please', 'can', 'you', 'help', 'me', 'find', 'search',
  'look', 'looking', 'for', 'a', 'an', 'the', 'my', 'i', 'is', 'are', 'there',
  'any', 'where', 'was', 'in', 'on', 'at', 'near', 'around', 'campus', 'with',
  'item', 'items', 'report', 'reports', 'show', 'see', 'list', 'lost', 'found',
  'have', 'has', 'someone', 'anyone', 'did', 'do', 'does', 'get', 'about',
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractKeywords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !CHAT_STOP_WORDS.has(word));
}

async function searchMatchingItems(keywords, preferredType = null) {
  if (keywords.length === 0) return [];

  const orClauses = keywords.flatMap((kw) => {
    const regex = new RegExp(escapeRegex(kw), 'i');
    return [
      { itemName: regex },
      { category: regex },
      { location: regex },
      { description: regex },
    ];
  });

  const filter = { $or: orClauses };
  if (preferredType) {
    filter.type = preferredType;
  }

  return Item.find(filter)
    .select('_id itemName category location date type status')
    .sort({ createdAt: -1 })
    .limit(5);
}

// POST /api/chat
const handleChatMessage = async (req, res, next) => {
  try {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!rawMessage) {
      return res.status(400).json({ message: 'Please enter a message.' });
    }

    if (rawMessage.length > 300) {
      return res.status(400).json({ message: 'Message cannot exceed 300 characters.' });
    }

    const lower = rawMessage.toLowerCase();
    const keywords = extractKeywords(rawMessage);

    // 1. Greetings
    if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(lower) && keywords.length === 0) {
      return res.json({
        reply:
          'Hi! I am the FindIt Assistant. Ask me to search lost or found items (for example, "find headphones" or "lost bottle"), check campus stats, or explain how reporting and claims work.',
        actions: [
          { label: 'Browse Items', to: '/browse' },
          { label: 'Report Lost', to: '/report-lost' },
          { label: 'Report Found', to: '/report-found' },
        ],
      });
    }

    // 2. Live Campus Stats
    if (/(stat|stats|how many|total|count|summary|overview)/.test(lower)) {
      const [total, lost, found, claimed, returned] = await Promise.all([
        Item.countDocuments(),
        Item.countDocuments({ type: 'lost' }),
        Item.countDocuments({ type: 'found' }),
        Item.countDocuments({ status: 'Claimed' }),
        Item.countDocuments({ status: 'Returned' }),
      ]);

      return res.json({
        reply: `Right now FindIt has ${total} total reports: ${lost} Lost, ${found} Found, ${claimed} Claimed, and ${returned} Returned.`,
        actions: [{ label: 'Browse All Items', to: '/browse' }],
      });
    }

    // 3. Claims & Verification Help
    if (/(claim|verify|ownership|approve|reject)/.test(lower) && keywords.filter((k) => !['claim', 'claims', 'verify', 'ownership', 'approve', 'reject'].includes(k)).length === 0) {
      return res.json({
        reply:
          'To claim an item: open its details page, click "Submit Ownership Claim", and enter your reason plus private identifying details (unique marks, contents, or stickers). The reporter or an admin reviews it—claims are never auto-approved, and you cannot claim your own report.',
        actions: [
          { label: 'Browse Items', to: '/browse' },
          { label: 'My Claims', to: '/my-claims' },
        ],
      });
    }

    // 4. Matching Help
    if (/(match|matches|matching|score)/.test(lower) && keywords.filter((k) => !['match', 'matches', 'matching', 'score'].includes(k)).length === 0) {
      return res.json({
        reply:
          'FindIt compares Lost vs. Found reports using rule-based scoring on Category, Name/Description keywords, Location closeness, and Date proximity. Open any item and click "Find Possible Matches" to see scored results.',
        actions: [{ label: 'Browse Items', to: '/browse' }],
      });
    }

    // 5. Reporting Help + Opposite-Type Search when user says "I lost/found <item>"
    const mentionsLost = /\blost\b/.test(lower);
    const mentionsFound = /\bfound\b/.test(lower);

    if (keywords.length > 0) {
      // If user says "I lost my headphones", search FOUND items first; if none, search all items.
      let preferredType = null;
      if (/\bi lost\b|\blost my\b/.test(lower)) {
        preferredType = 'found';
      } else if (/\bi found\b|\bfound a\b|\bfound an\b/.test(lower)) {
        preferredType = 'lost';
      } else if (mentionsLost && !mentionsFound) {
        preferredType = 'lost';
      } else if (mentionsFound && !mentionsLost) {
        preferredType = 'found';
      }

      let items = await searchMatchingItems(keywords, preferredType);
      if (items.length === 0 && preferredType) {
        items = await searchMatchingItems(keywords, null);
      }

      if (items.length > 0) {
        const prefix =
          preferredType === 'found' && /\bi lost\b|\blost my\b/.test(lower)
            ? `I searched Found reports for "${keywords.join(' ')}" and found ${items.length} potential item(s):`
            : `I found ${items.length} report(s) matching "${keywords.join(' ')}":`;

        const actions = [
          { label: 'View All in Browse', to: `/browse?search=${encodeURIComponent(keywords[0])}` },
        ];
        if (/\bi lost\b|\blost my\b/.test(lower)) {
          actions.push({ label: 'Report Lost Item', to: '/report-lost' });
        } else if (/\bi found\b|\bfound a\b|\bfound an\b/.test(lower)) {
          actions.push({ label: 'Report Found Item', to: '/report-found' });
        }

        return res.json({
          reply: prefix,
          items,
          actions,
        });
      }

      return res.json({
        reply: `I couldn't find any reports matching "${keywords.join(' ')}" yet. You can browse all items or submit a new report so others can match it.`,
        actions: [
          { label: 'Report Lost', to: '/report-lost' },
          { label: 'Report Found', to: '/report-found' },
          { label: 'Browse All', to: '/browse' },
        ],
      });
    }

    // 6. General Report Instructions
    if (mentionsLost || mentionsFound || /(how|report|submit|post)/.test(lower)) {
      return res.json({
        reply:
          'To report an item, log in and open "Report Lost" or "Report Found". Add the item name, category, location, date, an optional photo, and private identifying details (kept hidden from public pages for owner verification).',
        actions: [
          { label: 'Report Lost', to: '/report-lost' },
          { label: 'Report Found', to: '/report-found' },
        ],
      });
    }

    // 7. Admin Help
    if (/\badmin\b/.test(lower)) {
      return res.json({
        reply:
          'Admin accounts are assigned manually in MongoDB by changing a user\'s role from "user" to "admin". Admins can view totals, delete bad/duplicate reports, approve/reject claims, and update item statuses.',
        actions: [{ label: 'Admin Dashboard', to: '/admin' }],
      });
    }

    // 8. Default Help Fallback
    return res.json({
      reply:
        'I can help you search items (e.g., "find headphones", "lost wallet", "found ID card"), check campus report stats, or guide you through reporting and claiming.',
      actions: [
        { label: 'Browse Items', to: '/browse' },
        { label: 'Report Lost', to: '/report-lost' },
        { label: 'My Claims', to: '/my-claims' },
      ],
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { handleChatMessage };
