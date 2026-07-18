const nodemailer = require('nodemailer');
const User = require('../models/User.model');
const Goal = require('../models/Goal.model');
const Notification = require('../models/Notification.model');
const { emitToUser } = require('../socket/index');

const BASE_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const loginLink = (redirectPath) => `${BASE_URL}/login?redirect=${encodeURIComponent(redirectPath)}`;

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

console.log('Mailer ready — SMTP user:', process.env.SMTP_USER);

const renderEmail = (title, message, buttonText, buttonLink) => {
  return `
    <div style="margin:0;padding:0;background:#F3F4F6;font-family:Inter,Segoe UI,Arial,sans-serif;color:#111827;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;background:#F3F4F6;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E5E7EB;box-shadow:0 12px 30px rgba(15,23,42,.08);">
              <tr>
                <td style="padding:24px 28px;background:linear-gradient(135deg,#4F46E5 0%,#0F766E 100%);color:#ffffff;">
                  <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.85;font-weight:700;">GoalFlow</div>
                  <div style="font-size:22px;line-height:1.3;font-weight:800;margin-top:8px;">${title}</div>
                </td>
              </tr>
              <tr>
                <td style="padding:28px;">
                  <div style="font-size:15px;line-height:1.7;color:#374151;">${message}</div>
                  <div style="margin-top:28px;">
                    <a href="${buttonLink}" style="display:inline-block;background:#4F46E5;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px;">${buttonText}</a>
                  </div>
                  <div style="margin-top:22px;font-size:12px;line-height:1.6;color:#6B7280;">
                    If the button does not work, copy and paste this link into your browser:<br />
                    <span style="word-break:break-all;color:#4F46E5;">${buttonLink}</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 28px 24px;font-size:11px;color:#9CA3AF;border-top:1px solid #F3F4F6;">
                  This is an automated message from GoalFlow. Please do not reply to this email.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;
};

const safeSendMail = async (toEmail, subject, html) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('[Email skipped — no SMTP config] To:', toEmail, 'Subject:', subject);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"GoalFlow" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject,
      html,
    });
    console.log('✉️  Email sent →', toEmail, subject);
  } catch (err) {
    console.error('Email send failed:', err.message);
  }
};

const sendNotification = async ({ recipientId, type, title, body, link, metadata }) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      type,
      title,
      body,
      link,
      metadata,
    });

    emitToUser(recipientId, 'notification:new', {
      _id: notification._id,
      type,
      title,
      body,
      link,
      read: notification.read,
      createdAt: notification.createdAt,
    });

    return notification;
  } catch (err) {
    console.error('[NotificationService] sendNotification error:', err.message);
  }
};

const sendGoalSubmittedEmail = async (employeeId, cycleId) => {
  try {
    const employee = await User.findById(employeeId).select('name managerId');
    if (!employee || !employee.managerId) return;
    const manager = await User.findById(employee.managerId).select('email name');
    if (!manager || !manager.email) return;
    const goalCount = await Goal.countDocuments({ employeeId, cycleId });

    const subject = '[GoalFlow] Goal sheet pending your review';
    const message = `${employee.name} has submitted ${goalCount} goals for your review.`;
    const html = renderEmail(subject, message, 'Review in GoalFlow', loginLink('/manager/approvals'));

    await safeSendMail(manager.email, subject, html);

    // Trigger in-app notification
    await sendNotification({
      recipientId: employee.managerId,
      type: 'GOAL_SUBMITTED',
      title: 'Goal sheet pending your review 📝',
      body: `${employee.name} has submitted goals for review.`,
      link: '/manager/approvals',
    });
  } catch (err) {
    console.error('sendGoalSubmittedEmail error:', err.message);
  }
};

const sendGoalApprovedEmail = async (employeeId) => {
  try {
    const employee = await User.findById(employeeId).select('email name');
    if (!employee || !employee.email) return;

    const subject = '[GoalFlow] Your goals have been approved 🎉';
    const message = `Congratulations ${employee.name}! Your goals have been approved.`;
    const html = renderEmail(subject, message, 'Open GoalFlow', loginLink('/employee/goals'));

    await safeSendMail(employee.email, subject, html);

    // Trigger in-app notification
    await sendNotification({
      recipientId: employeeId,
      type: 'GOAL_APPROVED',
      title: 'Your goals have been approved 🎉',
      body: 'Your goals have been approved by your manager.',
      link: '/employee/goals',
    });
  } catch (err) {
    console.error('sendGoalApprovedEmail error:', err.message);
  }
};

const sendGoalReturnedEmail = async (employeeId, managerComment) => {
  try {
    const employee = await User.findById(employeeId).select('email name');
    if (!employee || !employee.email) return;

    const subject = '[GoalFlow] Your goals need revision';
    const message = `Your manager has returned your goals with the following comment: ${managerComment || 'Please review and resubmit.'}`;
    const html = renderEmail(subject, message, 'Review and Update', loginLink('/employee/goals'));

    await safeSendMail(employee.email, subject, html);

    // Trigger in-app notification
    await sendNotification({
      recipientId: employeeId,
      type: 'GOAL_RETURNED',
      title: 'Your goals need revision 🔄',
      body: `Comment: ${managerComment || 'Please review and resubmit.'}`,
      link: '/employee/goals',
    });
  } catch (err) {
    console.error('sendGoalReturnedEmail error:', err.message);
  }
};

const sendBlockerFlaggedEmail = async (employeeId, goalTitle, blockerReason) => {
  try {
    const employee = await User.findById(employeeId).select('name managerId');
    if (!employee || !employee.managerId) return;
    const manager = await User.findById(employee.managerId).select('email name');
    if (!manager || !manager.email) return;

    const subject = `[GoalFlow] 🚧 Blocker flagged by ${employee.name}`;
    const message = `${employee.name} flagged a blocker on "${goalTitle}". Reason: ${blockerReason || 'No reason provided'}`;
    const html = renderEmail(subject, message, 'Open Team Check-ins', loginLink('/manager/checkins'));

    await safeSendMail(manager.email, subject, html);

    // Trigger in-app notification
    await sendNotification({
      recipientId: employee.managerId,
      type: 'BLOCKER_FLAGGED',
      title: `🚧 Blocker flagged by ${employee.name}`,
      body: `Blocker on "${goalTitle}": ${blockerReason || 'No reason provided'}`,
      link: '/manager/checkins',
    });
  } catch (err) {
    console.error('sendBlockerFlaggedEmail error:', err.message);
  }
};

const sendEscalationEmail = async (userId, type) => {
  try {
    const user = await User.findById(userId).select('email name');
    if (!user || !user.email) return;

    if (type === 'submit_reminder') {
      const subject = '[GoalFlow] Reminder: Submit your goals before deadline';
      const message = `This is a reminder to submit your goals before the deadline.`;
      const html = renderEmail(subject, message, 'Submit Goals', loginLink('/employee/goals'));
      await safeSendMail(user.email, subject, html);

      await sendNotification({
        recipientId: userId,
        type: 'CHECKIN_REMINDER',
        title: 'Reminder: Submit your goals ⏰',
        body: 'Please submit your goals before the deadline.',
        link: '/employee/goals',
      });
    } else if (type === 'approval_reminder') {
      const subject = '[GoalFlow] Reminder: Team goals are waiting for your approval';
      const message = `Some team members have submitted goals and are awaiting your approval.`;
      const html = renderEmail(subject, message, 'Review Approvals', loginLink('/manager/approvals'));
      await safeSendMail(user.email, subject, html);

      await sendNotification({
        recipientId: userId,
        type: 'GOAL_SUBMITTED',
        title: 'Reminder: Review pending team goals ⏰',
        body: 'Team members are awaiting your approval on their goals.',
        link: '/manager/approvals',
      });
    }
  } catch (err) {
    console.error('sendEscalationEmail error:', err.message);
  }
};

module.exports = {
  sendGoalSubmittedEmail,
  sendGoalApprovedEmail,
  sendGoalReturnedEmail,
  sendBlockerFlaggedEmail,
  sendEscalationEmail,
  sendNotification,
};
