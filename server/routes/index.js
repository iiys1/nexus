const express  = require('express');
const { body, query } = require('express-validator');
const rateLimit = require('express-rate-limit');
const router   = express.Router();

const { authenticate, requireAdmin, requireVerified } = require('../middleware/auth');
const authCtrl   = require('../controllers/authController');
const clientCtrl = require('../controllers/clientController');
const adminCtrl  = require('../controllers/adminController');
const publicCtrl = require('../controllers/publicController');

// ── Rate limiters ────────────────────────────────────────────
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' } });
const apiLimiter  = rateLimit({ windowMs: 60 * 1000, max: 100 });

// ── Validation helpers ───────────────────────────────────────
const validateRegister = [
  body('full_name').trim().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
];
const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

// ════════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════════
router.post('/auth/register',              authLimiter, validateRegister, authCtrl.register);
router.get ('/auth/verify-email',          authCtrl.verifyEmail);
router.post('/auth/login',                 authLimiter, validateLogin, authCtrl.login);
router.post('/auth/forgot-password',       authLimiter, body('email').isEmail(), authCtrl.forgotPassword);
router.post('/auth/reset-password',        authLimiter, authCtrl.resetPassword);
router.post('/auth/resend-verification',   authLimiter, authCtrl.resendVerification);
router.get ('/auth/me',                    authenticate, authCtrl.getMe);

// ════════════════════════════════════════════════════════════
//  PUBLIC
// ════════════════════════════════════════════════════════════
router.post('/public/quote', apiLimiter, [
  body('full_name').trim().isLength({ min: 2 }),
  body('email').isEmail(),
  body('message').trim().isLength({ min: 10 }),
], publicCtrl.submitQuote);

router.get('/public/plans', publicCtrl.getPlans);

// ════════════════════════════════════════════════════════════
//  CLIENT (authenticated + verified)
// ════════════════════════════════════════════════════════════
router.use('/client', authenticate, requireVerified);

router.get ('/client/dashboard',          clientCtrl.getDashboard);
router.get ('/client/site',               clientCtrl.getSite);
router.get ('/client/invoices',           clientCtrl.getInvoices);
router.get ('/client/tickets',            clientCtrl.getTickets);
router.get ('/client/tickets/:id',        clientCtrl.getTicketById);
router.post('/client/tickets',            clientCtrl.createTicket);
router.post('/client/tickets/:id/reply',  clientCtrl.replyToTicket);
router.put ('/client/profile',            clientCtrl.updateProfile);

// ════════════════════════════════════════════════════════════
//  ADMIN (authenticated + admin role)
// ════════════════════════════════════════════════════════════
router.use('/admin', authenticate, requireAdmin);

router.post('/admin/register',                      adminCtrl.registerAdmin);
router.get ('/admin/overview',                      adminCtrl.getOverview);
router.get ('/admin/clients',                       adminCtrl.getClients);
router.get ('/admin/clients/:id',                   adminCtrl.getClientById);
router.post('/admin/clients/:id/site',              adminCtrl.upsertClientSite);
router.post('/admin/clients/:id/invoices',          adminCtrl.createInvoice);
router.get ('/admin/invoices',                      adminCtrl.getInvoices);
router.patch('/admin/invoices/:id/status',          adminCtrl.updateInvoiceStatus);
router.get ('/admin/tickets',                       adminCtrl.getTickets);
router.get ('/admin/tickets/:id',                   adminCtrl.getTicketById);
router.post('/admin/tickets/:id/reply',             adminCtrl.replyToTicket);
router.get ('/admin/deployment',                    adminCtrl.getDeploymentTracker);
router.get ('/admin/plans',                         adminCtrl.getPlans);
router.get ('/admin/quotes',                        adminCtrl.getQuotes);
router.patch('/admin/quotes/:id',                   adminCtrl.updateQuote);

module.exports = router;
