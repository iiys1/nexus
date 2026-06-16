const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

// ── GET /api/client/dashboard ────────────────────────────────
const getDashboard = async (req, res) => {
  try {
    const clientId = req.user.id;

    const [[site]]     = await db.query('SELECT s.*, p.name AS plan_name, p.name_ar AS plan_name_ar, p.features FROM sites s LEFT JOIN plans p ON p.id = s.plan_id WHERE s.client_id = ?', [clientId]);
    const [invoices]   = await db.query('SELECT * FROM invoices WHERE client_id = ? ORDER BY created_at DESC LIMIT 5', [clientId]);
    const [tickets]    = await db.query('SELECT id, subject, status, priority, created_at FROM tickets WHERE client_id = ? ORDER BY created_at DESC LIMIT 5', [clientId]);

    const [[counts]]   = await db.query(
      `SELECT 
        (SELECT COUNT(*) FROM invoices WHERE client_id = ? AND status = 'pending')   AS pending_invoices,
        (SELECT COUNT(*) FROM tickets  WHERE client_id = ? AND status NOT IN ('resolved','closed')) AS open_tickets`,
      [clientId, clientId]
    );

    res.json({ success: true, data: { site: site || null, invoices, tickets, counts } });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ success: false, message: 'Failed to load dashboard.' });
  }
};

// ── GET /api/client/site ─────────────────────────────────────
const getSite = async (req, res) => {
  try {
    const [[site]] = await db.query(
      'SELECT s.*, p.name AS plan_name, p.features FROM sites s LEFT JOIN plans p ON p.id = s.plan_id WHERE s.client_id = ?',
      [req.user.id]
    );
    res.json({ success: true, data: site || null });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load site info.' });
  }
};

// ── GET /api/client/invoices ─────────────────────────────────
const getInvoices = async (req, res) => {
  try {
    const [invoices] = await db.query(
      'SELECT i.*, p.name AS plan_name FROM invoices i LEFT JOIN plans p ON p.id = i.plan_id WHERE i.client_id = ? ORDER BY i.created_at DESC',
      [req.user.id]
    );
    res.json({ success: true, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load invoices.' });
  }
};

// ── GET /api/client/tickets ──────────────────────────────────
const getTickets = async (req, res) => {
  try {
    const [tickets] = await db.query(
      'SELECT * FROM tickets WHERE client_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load tickets.' });
  }
};

// ── GET /api/client/tickets/:id ──────────────────────────────
const getTicketById = async (req, res) => {
  try {
    const [[ticket]] = await db.query(
      'SELECT * FROM tickets WHERE id = ? AND client_id = ?',
      [req.params.id, req.user.id]
    );
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    const [messages] = await db.query(
      `SELECT tm.*, u.full_name, u.role, u.avatar_url 
       FROM ticket_messages tm 
       JOIN users u ON u.id = tm.sender_id 
       WHERE tm.ticket_id = ? AND tm.is_internal = FALSE
       ORDER BY tm.created_at ASC`,
      [req.params.id]
    );

    res.json({ success: true, data: { ticket, messages } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load ticket.' });
  }
};

// ── POST /api/client/tickets ─────────────────────────────────
const createTicket = async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;
    const ticketId = uuidv4();

    await db.query(
      'INSERT INTO tickets (id, client_id, subject, description, category, priority) VALUES (?, ?, ?, ?, ?, ?)',
      [ticketId, req.user.id, subject, description, category || 'other', priority || 'medium']
    );

    res.status(201).json({ success: true, message: 'Ticket created.', ticketId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create ticket.' });
  }
};

// ── POST /api/client/tickets/:id/reply ──────────────────────
const replyToTicket = async (req, res) => {
  try {
    const [[ticket]] = await db.query(
      'SELECT id FROM tickets WHERE id = ? AND client_id = ?',
      [req.params.id, req.user.id]
    );
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    const msgId = uuidv4();
    await db.query(
      'INSERT INTO ticket_messages (id, ticket_id, sender_id, message) VALUES (?, ?, ?, ?)',
      [msgId, req.params.id, req.user.id, req.body.message]
    );

    await db.query('UPDATE tickets SET status = ?, updated_at = NOW() WHERE id = ?', ['open', req.params.id]);

    res.status(201).json({ success: true, message: 'Reply sent.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send reply.' });
  }
};

// ── PUT /api/client/profile ──────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { full_name, company_name, phone, country, language } = req.body;
    await db.query(
      'UPDATE users SET full_name = ?, company_name = ?, phone = ?, country = ?, language = ? WHERE id = ?',
      [full_name, company_name, phone, country, language, req.user.id]
    );
    res.json({ success: true, message: 'Profile updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

module.exports = { getDashboard, getSite, getInvoices, getTickets, getTicketById, createTicket, replyToTicket, updateProfile };
