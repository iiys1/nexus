const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const emailStyles = `
  font-family: 'Segoe UI', Arial, sans-serif;
  background: #050510;
  color: #e8e8ff;
`;

const sendVerificationEmail = async (to, name, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from:    process.env.SMTP_FROM,
    to,
    subject: 'Verify your nexus account',
    html: `
      <div style="${emailStyles} padding: 40px; max-width: 600px; margin: auto; border-radius: 12px;">
        <h1 style="color: #00F5FF; font-size: 28px; margin-bottom: 8px;">nexus</h1>
        <h2 style="color: #e8e8ff; font-weight: 400;">Welcome, ${name}!</h2>
        <p style="color: #9999cc; line-height: 1.6;">
          Thank you for joining nexus. Please verify your email address to activate your account.
        </p>
        <a href="${verifyUrl}"
           style="display: inline-block; margin: 24px 0; padding: 14px 32px;
                  background: linear-gradient(135deg, #00F5FF, #BF00FF);
                  color: #050510; font-weight: bold; border-radius: 8px;
                  text-decoration: none; font-size: 16px;">
          Verify My Email
        </a>
        <p style="color: #666699; font-size: 13px;">
          This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
        </p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (to, name, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    from:    process.env.SMTP_FROM,
    to,
    subject: 'Reset your nexus password',
    html: `
      <div style="${emailStyles} padding: 40px; max-width: 600px; margin: auto; border-radius: 12px;">
        <h1 style="color: #00F5FF; font-size: 28px; margin-bottom: 8px;">nexus</h1>
        <h2 style="color: #e8e8ff; font-weight: 400;">Password Reset</h2>
        <p style="color: #9999cc; line-height: 1.6;">
          Hi ${name}, we received a request to reset your password. Click below to proceed.
        </p>
        <a href="${resetUrl}"
           style="display: inline-block; margin: 24px 0; padding: 14px 32px;
                  background: linear-gradient(135deg, #BF00FF, #FF006E);
                  color: #fff; font-weight: bold; border-radius: 8px;
                  text-decoration: none; font-size: 16px;">
          Reset Password
        </a>
        <p style="color: #666699; font-size: 13px;">
          This link expires in 1 hour. If you didn't request this, ignore this email.
        </p>
      </div>
    `,
  });
};

const sendWelcomeEmail = async (to, name) => {
  await transporter.sendMail({
    from:    process.env.SMTP_FROM,
    to,
    subject: 'Your nexus account is ready!',
    html: `
      <div style="${emailStyles} padding: 40px; max-width: 600px; margin: auto; border-radius: 12px;">
        <h1 style="color: #00F5FF; font-size: 28px; margin-bottom: 8px;">nexus</h1>
        <h2 style="color: #e8e8ff; font-weight: 400;">You're all set, ${name}!</h2>
        <p style="color: #9999cc; line-height: 1.6;">
          Your account has been verified. Log in to your dashboard to track your website's progress, 
          view invoices, and get support.
        </p>
        <a href="${process.env.CLIENT_URL}/login"
           style="display: inline-block; margin: 24px 0; padding: 14px 32px;
                  background: linear-gradient(135deg, #00F5FF, #BF00FF);
                  color: #050510; font-weight: bold; border-radius: 8px;
                  text-decoration: none; font-size: 16px;">
          Go to Dashboard
        </a>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail };
