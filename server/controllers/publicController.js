const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

// ── POST /api/public/quote ───────────────────────────────────
const submitQuote = async (req, res) => {
  try {
    const { full_name, email, company, phone, business_type, message } = req.body;

    await db.query(
      'INSERT INTO quote_requests (id, full_name, email, company, phone, business_type, message) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [uuidv4(), full_name, email, company || null, phone || null, business_type || null, message]
    );

    res.status(201).json({ success: true, message: 'Quote request submitted! We\'ll be in touch within 24 hours.' });
  } catch (err) {
    console.error('Quote error:', err);
    res.status(500).json({ success: false, message: 'Failed to submit quote. Please try again.' });
  }
};

// ── GET /api/public/plans ─────────────────────────────────────
const getPlans = async (req, res) => {
  try {
    const [plans] = await db.query('SELECT * FROM plans WHERE is_active = TRUE ORDER BY annual_price ASC');
    res.json({ success: true, data: plans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load plans.' });
  }
};

module.exports = { submitQuote, getPlans };
