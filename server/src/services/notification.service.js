const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const BASE_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const templates = {
  goal_submitted: (data) => ({
    subject: `${data.employeeName} submitted their goals for review`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #4F46E5; padding: 24px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">GoalFlow</h1>
        </div>
        <div style="background: #fff; padding: 32px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 8px 8px;">
          <h2 style="color: #111827;">Goals Submitted for Review</h2>
          <p style="color: #6B7280;">${data.employeeName} has submitted <strong>${data.goalCount} goals</strong> for your approval.</p>
          <a href="${BASE_URL}/manager/approvals" style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">Review Goals</a>
        </div>
      </div>
    `,
  }),

  goal_approved: (data) => ({
    subject: 'Your goals have been approved! 🎉',
    html: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #10B981; padding: 24px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">GoalFlow</h1>
        </div>
        <div style="background: #fff; padding: 32px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 8px 8px;">
          <h2 style="color: #111827;">Goals Approved! 🎉</h2>
          <p style="color: #6B7280;">Your goal sheet has been approved by your manager. Your goals are now locked and active for the cycle.</p>
          <a href="${BASE_URL}/employee/goals" style="display: inline-block; background: #10B981; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">View My Goals</a>
        </div>
      </div>
    `,
  }),

  goal_returned: (data) => ({
    subject: 'Your goals need revision',
    html: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #F59E0B; padding: 24px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">GoalFlow</h1>
        </div>
        <div style="background: #fff; padding: 32px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 8px 8px;">
          <h2 style="color: #111827;">Goals Returned for Revision</h2>
          <p style="color: #6B7280;">Your manager has returned your goal sheet with the following comment:</p>
          <blockquote style="border-left: 4px solid #F59E0B; padding-left: 16px; color: #374151; margin: 16px 0;">${data.comment || 'Please review and resubmit.'}</blockquote>
          <a href="${BASE_URL}/employee/goals" style="display: inline-block; background: #F59E0B; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">Revise Goals</a>
        </div>
      </div>
    `,
  }),

  checkin_reminder: (data) => ({
    subject: `Reminder: ${data.quarter} check-in window is open`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #3B82F6; padding: 24px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">GoalFlow</h1>
        </div>
        <div style="background: #fff; padding: 32px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 8px 8px;">
          <h2 style="color: #111827;">${data.quarter} Check-in Window is Open</h2>
          <p style="color: #6B7280;">It's time to log your quarterly achievements. Please update your progress before the window closes.</p>
          <a href="${BASE_URL}/employee/quarterly-update" style="display: inline-block; background: #3B82F6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">Log Achievements</a>
        </div>
      </div>
    `,
  }),
};

const send = async ({ to, template, data }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[Email skipped — no SMTP config] To: ${to}, Template: ${template}`);
    return;
  }

  try {
    const { subject, html } = templates[template](data);
    await transporter.sendMail({
      from: `"GoalFlow" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✉️  Email sent: ${template} → ${to}`);
  } catch (err) {
    console.error(`Email send failed (${template}):`, err.message);
  }
};

module.exports = { send };
