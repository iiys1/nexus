const db   = require('../config/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ── GET /api/admin/overview ──────────────────────────────────
const getOverview = async (req, res) => {
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'client')                        AS total_clients,
        (SELECT COUNT(*) FROM sites  WHERE status = 'live')                       AS live_sites,
        (SELECT COUNT(*) FROM sites  WHERE status IN ('pending','in_progress'))   AS sites_in_progress,
        (SELECT COUNT(*) FROM tickets WHERE status NOT IN ('resolved','closed'))  AS open_tickets,
        (SELECT COUNT(*) FROM invoices WHERE status = 'pending')                  AS pending_invoices,
        (SELECT COALESCE(SUM(amount),0) FROM invoices WHERE status = 'paid' AND YEAR(paid_at) = YEAR(NOW())) AS revenue_ytd,
        (SELECT COUNT(*) FROM quote_requests WHERE status = 'new')                AS new_quotes
    `);

    const [recentClients] = await db.query(
      `SELECT u.id, u.full_name, u.email, u.company_name, u.created_at, s.status AS site_status
       FROM users u LEFT JOIN sites s ON s.client_id = u.id
       WHERE u.role = 'client' ORDER BY u.created_at DESC LIMIT 8`
    );

    const [recentTickets] = await db.query(
      `SELECT t.*, u.full_name, u.company_name 
       FROM tickets t JOIN users u ON u.id = t.client_id 
       ORDER BY t.created_at DESC LIMIT 8`
    );

    res.json({ success: true, data: { stats, recentClients, recentTickets } });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ success: false, message: 'Failed to load overview.' });
  }
};

// ── GET /api/admin/clients ───────────────────────────────────
const getClients = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like   = `%${search}%`;

    const [clients] = await db.query(
      `SELECT u.id, u.full_name, u.email, u.company_name, u.phone, u.country, u.is_verified, u.created_at,
              s.id AS site_id, s.status AS site_status, s.domain, s.deployment_stage,
              p.name AS plan_name,
              (SELECT COUNT(*) FROM invoices WHERE client_id = u.id AND status = 'pending') AS pending_invoices,
              (SELECT COUNT(*) FROM tickets  WHERE client_id = u.id AND status NOT IN ('resolved','closed')) AS open_tickets
       FROM users u
       LEFT JOIN sites    s ON s.client_id = u.id
       LEFT JOIN plans    p ON p.id = s.plan_id
       WHERE u.role = 'client' AND (u.full_name LIKE ? OR u.email LIKE ? OR u.company_name LIKE ?)
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [like, like, like, parseInt(limit), offset]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM users WHERE role = 'client' AND (full_name LIKE ? OR email LIKE ? OR company_name LIKE ?)`,
      [like, like, like]
    );

    res.json({ success: true, data: clients, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load clients.' });
  }
};

// ── GET /api/admin/clients/:id ───────────────────────────────
const getClientById = async (req, res) => {
  try {
    const [[client]] = await db.query(
      'SELECT id, full_name, email, company_name, phone, country, is_verified, created_at FROM users WHERE id = ? AND role = \'client\'',
      [req.params.id]
    );
    if (!client) return res.status(404).json({ success: false, message: 'Client not found.' });

    const [[site]]   = await db.query('SELECT s.*, p.name AS plan_name FROM sites s LEFT JOIN plans p ON p.id = s.plan_id WHERE s.client_id = ?', [req.params.id]);
    const [invoices] = await db.query('SELECT * FROM invoices WHERE client_id = ? ORDER BY created_at DESC', [req.params.id]);
    const [tickets]  = await db.query('SELECT * FROM tickets  WHERE client_id = ? ORDER BY created_at DESC', [req.params.id]);

    res.json({ success: true, data: { client, site: site || null, invoices, tickets } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load client.' });
  }
};

// ── POST /api/admin/clients/:id/site ─────────────────────────
const upsertClientSite = async (req, res) => {
  try {
    const { plan_id, domain, requested_domain, status, deployment_stage, stage_notes, tech_stack, repo_url, preview_url, live_url, admin_notes } = req.body;
    const clientId = req.params.id;

    const [[existing]] = await db.query('SELECT id FROM sites WHERE client_id = ?', [clientId]);

    if (existing) {
      await db.query(
        `UPDATE sites SET plan_id=?,domain=?,requested_domain=?,status=?,deployment_stage=?,stage_notes=?,
         tech_stack=?,repo_url=?,preview_url=?,live_url=?,admin_notes=?,
         launched_at = CASE WHEN status='live' AND launched_at IS NULL THEN NOW() ELSE launched_at END
         WHERE client_id=?`,
        [plan_id, domain, requested_domain, status, deployment_stage, stage_notes, tech_stack, repo_url, preview_url, live_url, admin_notes, clientId]
      );
    } else {
      await db.query(
        `INSERT INTO sites (id,client_id,plan_id,domain,requested_domain,status,deployment_stage,stage_notes,tech_stack,repo_url,preview_url,live_url,admin_notes)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [uuidv4(), clientId, plan_id, domain, requested_domain, status||'pending', deployment_stage||'requirements', stage_notes, tech_stack, repo_url, preview_url, live_url, admin_notes]
      );
    }

    res.json({ success: true, message: 'Site updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update site.' });
  }
};

// ── GET /api/admin/invoices ──────────────────────────────────
const getInvoices = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where  = status ? 'AND i.status = ?' : '';
    const params = status ? [status, parseInt(limit), offset] : [parseInt(limit), offset];

    const [invoices] = await db.query(
      `SELECT i.*, u.full_name, u.company_name, u.email, p.name AS plan_name
       FROM invoices i
       JOIN users u ON u.id = i.client_id
       LEFT JOIN plans p ON p.id = i.plan_id
       WHERE 1=1 ${where}
       ORDER BY i.created_at DESC
       LIMIT ? OFFSET ?`,
      params
    );

    res.json({ success: true, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load invoices.' });
  }
};

// ── POST /api/admin/clients/:id/invoices ─────────────────────
const createInvoice = async (req, res) => {
  try {
    const { plan_id, amount, currency, due_date, period_start, period_end, notes } = req.body;
    const invoiceId = uuidv4();
    const invoiceNumber = `WC-${Date.now()}`;

    await db.query(
      `INSERT INTO invoices (id,client_id,plan_id,amount,currency,due_date,period_start,period_end,notes,invoice_number)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [invoiceId, req.params.id, plan_id, amount, currency||'USD', due_date, period_start, period_end, notes, invoiceNumber]
    );

    res.status(201).json({ success: true, invoiceId, invoiceNumber });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create invoice.' });
  }
};

// ── PATCH /api/admin/invoices/:id/status ─────────────────────
const updateInvoiceStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const paid_at = status === 'paid' ? 'NOW()' : 'NULL';

    await db.query(
      `UPDATE invoices SET status = ?, paid_at = ${status === 'paid' ? 'NOW()' : 'NULL'}, updated_at = NOW() WHERE id = ?`,
      status === 'paid' ? [status, req.params.id] : [status, req.params.id]
    );

    res.json({ success: true, message: 'Invoice status updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update invoice.' });
  }
};

// ── GET /api/admin/tickets ───────────────────────────────────
const getTickets = async (req, res) => {
  try {
    const { status, priority } = req.query;
    let where = 'WHERE 1=1';
    const params = [];
    if (status)   { where += ' AND t.status = ?';   params.push(status); }
    if (priority) { where += ' AND t.priority = ?'; params.push(priority); }

    const [tickets] = await db.query(
      `SELECT t.*, u.full_name, u.company_name, u.email,
              a.full_name AS assigned_to_name
       FROM tickets t
       JOIN users u ON u.id = t.client_id
       LEFT JOIN users a ON a.id = t.assigned_to
       ${where}
       ORDER BY FIELD(t.priority,'urgent','high','medium','low'), t.created_at ASC`,
      params
    );

    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load tickets.' });
  }
};

// ── GET /api/admin/tickets/:id ───────────────────────────────
const getTicketById = async (req, res) => {
  try {
    const [[ticket]] = await db.query(
      `SELECT t.*, u.full_name, u.email, u.company_name FROM tickets t JOIN users u ON u.id = t.client_id WHERE t.id = ?`,
      [req.params.id]
    );
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    const [messages] = await db.query(
      `SELECT tm.*, u.full_name, u.role FROM ticket_messages tm JOIN users u ON u.id = tm.sender_id WHERE tm.ticket_id = ? ORDER BY tm.created_at ASC`,
      [req.params.id]
    );

    res.json({ success: true, data: { ticket, messages } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load ticket.' });
  }
};

// ── POST /api/admin/tickets/:id/reply ────────────────────────
const replyToTicket = async (req, res) => {
  try {
    const { message, is_internal, status } = req.body;
    await db.query(
      'INSERT INTO ticket_messages (id, ticket_id, sender_id, message, is_internal) VALUES (?, ?, ?, ?, ?)',
      [uuidv4(), req.params.id, req.user.id, message, is_internal || false]
    );
    if (status) {
      await db.query('UPDATE tickets SET status = ?, assigned_to = ?, updated_at = NOW() WHERE id = ?',
        [status, req.user.id, req.params.id]);
    }
    res.status(201).json({ success: true, message: 'Reply sent.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reply.' });
  }
};

// ── GET /api/admin/deployment ─────────────────────────────────
const getDeploymentTracker = async (req, res) => {
  try {
    const [sites] = await db.query(
      `SELECT s.*, u.full_name, u.company_name, u.email, p.name AS plan_name
       FROM sites s
       JOIN users u ON u.id = s.client_id
       LEFT JOIN plans p ON p.id = s.plan_id
       ORDER BY s.updated_at DESC`
    );
    res.json({ success: true, data: sites });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load deployment tracker.' });
  }
};

// ── GET /api/admin/plans ──────────────────────────────────────
const getPlans = async (req, res) => {
  try {
    const [plans] = await db.query('SELECT * FROM plans ORDER BY annual_price ASC');
    res.json({ success: true, data: plans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load plans.' });
  }
};

// ── GET /api/admin/quotes ─────────────────────────────────────
const getQuotes = async (req, res) => {
  try {
    const [quotes] = await db.query('SELECT * FROM quote_requests ORDER BY created_at DESC');
    res.json({ success: true, data: quotes });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load quotes.' });
  }
};

// ── PATCH /api/admin/quotes/:id ───────────────────────────────
const updateQuote = async (req, res) => {
  try {
    const { status, admin_notes } = req.body;
    await db.query('UPDATE quote_requests SET status = ?, admin_notes = ? WHERE id = ?', [status, admin_notes, req.params.id]);
    res.json({ success: true, message: 'Quote updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update quote.' });
  }
};

// ── POST /api/admin/register ──────────────────────────────────
const registerAdmin = async (req, res) => {
  try {
    const { full_name, email, password, admin_secret } = req.body;
    if (admin_secret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid admin secret.' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ success: false, message: 'Email already registered.' });

    const password_hash = await bcrypt.hash(password, 12);
    await db.query(
      'INSERT INTO users (id, full_name, email, password_hash, role, is_verified) VALUES (?, ?, ?, ?, \'admin\', TRUE)',
      [uuidv4(), full_name, email, password_hash]
    );

    res.status(201).json({ success: true, message: 'Admin created.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create admin.' });
  }
};

module.exports = {
  getOverview, getClients, getClientById, upsertClientSite,
  getInvoices, createInvoice, updateInvoiceStatus,
  getTickets, getTicketById, replyToTicket,
  getDeploymentTracker, getPlans, getQuotes, updateQuote, registerAdmin
};
