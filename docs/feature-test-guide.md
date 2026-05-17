# GoalFlow Feature Test Guide

This guide explains the features that have been implemented in the current build, how to verify each one manually, and what output to expect.

## Current Coverage

Implemented features in the current codebase:

- Feature 1: Goal Progress Prediction
- Feature 2: Blocker Flag on Check-in
- Feature 3: Goal Version History Diff View
- Feature 4: Manager Quick-Triage Mode
- Feature 5: One-Click Clone Last Cycle Goals
- Feature 6: Threaded Goal Comments
- Feature 7: Anonymous Team Benchmark was removed on request
- Feature 8: Achievement Streak Badge
- Feature 9: Bulk Check-in CSV Upload was removed for now
- Feature 10: Goal Completion Certificate

Validation status so far:

- Client build passes.
- UI flows were implemented and wired.
- Full end-to-end API validation still depends on the running server, database, and environment variables.

## Seeded Test Accounts

The current seed is built to let you test the app by role and by feature:

- `employee@goalflow.com` / `Employee@123` - goal setting, add/edit, returned goal review, comments, version history.
- `employee2@goalflow.com` / `Employee@123` - approved locked goals, prediction badges, streak badge, certificate.
- `employee3@goalflow.com` / `Employee@123` - clone from last cycle.
- `employee4@goalflow.com` / `Employee@123` - manager triage / approval queue.
- `manager@goalflow.com` / `Manager@123` - approval queue and quick triage.
- `admin@goalflow.com` / `Admin@123` - admin access.

Current cycle state:

- Goal setting is open.
- Employee 1 has draft/returned goals with 60% total weightage.
- Employee 2 has approved locked goals with 100% weightage.
- Employee 3 has no current-cycle goals and can clone from the previous cycle.
- Employee 4 has submitted goals for triage testing.

## How to Use This Guide

1. Start the server and client.
2. Sign in with the correct role shown in each feature test.
3. Follow the steps in the test case.
4. Compare the result with the expected output.

## Test Matrix

### Feature 1: Goal Progress Prediction

What it does:

Predicts the final score for a goal after quarterly achievements are logged and shows a progress badge.

How to test:

1. Sign in as an employee.
2. Open your goals page.
3. Add at least one quarterly achievement to a goal.
4. Refresh or revisit the goal card.

Expected output:

- A prediction badge appears on the goal card.
- The badge shows a projection such as an on-track or at-risk message.
- The predicted score updates when new quarterly progress is added.

### Feature 2: Blocker Flag on Check-in

What it does:

Lets an employee mark a quarterly check-in as blocked and provide a short reason.

How to test:

1. Sign in as an employee.
2. Go to the quarterly check-in flow.
3. Select a goal and open the achievement entry form.
4. Turn on the blocker flag and enter a short reason.
5. Submit the check-in.
6. Open the manager check-in view.

Expected output:

- The achievement is saved with the blocker flag.
- The manager view highlights the goal as blocked.
- A notification is triggered if the notification service is configured.

### Feature 3: Goal Version History Diff View

What it does:

Shows how a goal changed across versions so the user can review edits before approval.

How to test:

1. Sign in as a manager or employee with edit permissions.
2. Open a goal that has been updated more than once.
3. Open the version history or diff view.
4. Compare two versions.

Expected output:

- A version list or diff panel appears.
- Added, changed, and removed content is visible.
- It is clear what changed between revisions.

### Feature 4: Manager Quick-Triage Mode

What it does:

Helps managers scan goals quickly and identify items that need attention.

How to test:

1. Sign in as a manager.
2. Open the team check-in or goals review screen.
3. Enable the triage or review mode if available in the UI.
4. Scan through the goal list.

Expected output:

- Goal cards become easier to review at a glance.
- Attention signals such as blockers or low progress are visually prominent.
- Navigation through items remains fast and clear.

### Feature 5: One-Click Clone Last Cycle Goals

What it does:

Copies the previous cycle’s goal structure into the current cycle so employees can reuse them quickly.

How to test:

1. Sign in as an employee.
2. Open the goal-setting page for a new cycle.
3. Click the clone-from-last-cycle action.
4. Review the generated goals before submission.

Expected output:

- The previous cycle’s goals appear in the current form.
- The copied goals preserve the original structure and weightage.
- The user can edit them before saving.

### Feature 6: Threaded Goal Comments

What it does:

Allows replies under a goal comment so discussion stays grouped by topic.

How to test:

1. Open a goal with comments.
2. Add a new comment.
3. Reply to that comment.
4. Refresh the page and reopen the thread.

Expected output:

- Replies appear nested under the parent comment.
- The thread order remains readable.
- New replies are preserved after refresh.

### Feature 7: Anonymous Team Benchmark

Status:

- Removed from the current implementation on request.
- No active UI or route should be expected for this feature.

Expected output:

- Nothing is shown for this feature in the app.

### Feature 8: Achievement Streak Badge

What it does:

Shows a streak badge when the user has consecutive check-ins or achievements over time.

How to test:

1. Sign in as an employee.
2. Complete achievements across multiple quarters.
3. Open the dashboard or check-in module.

Expected output:

- A streak badge appears once the streak condition is met.
- The badge updates as additional qualifying entries are added.

### Feature 9: Bulk Check-in CSV Upload

What it does:

This feature is currently removed from the app, so there is no bulk CSV upload UI to test.

How to test:

1. Open the quarterly update page.
2. Confirm the page shows goal cards instead of a CSV upload panel.

Expected output:

- There is no bulk template download button.
- There is no bulk upload button.
- Goal cards remain visible for manual check-in entry.

### Feature 10: Goal Completion Certificate

What it does:

Displays a certificate download option when all goals have Q4 achievement data and the average Q4 score is at least 90%.

How to test:

1. Sign in as an employee.
2. Make sure every approved goal has a Q4 achievement.
3. Confirm the average Q4 score is 90% or higher.
4. Open the employee dashboard.
5. Click the certificate button.

Expected output:

- A "Download Certificate" button appears only when the eligibility conditions are met.
- Clicking the button opens a print preview or browser print dialog.
- The certificate includes the employee name, cycle name, average score, and goal summary.

## Quick Verification Summary

If you want the fastest health check, verify these three things first:

1. Run the client build.
2. Confirm the employee dashboard loads without errors.
3. Open a goal, a check-in form, and the manager review page to confirm the feature-specific UI is present.

## Notes

- Some features depend on live data in MongoDB, so a clean app with no test data may not show every badge or button.
- Email-related checks need valid SMTP settings, preferably Ethereal in development.
- If a feature is not visible, it may be gated by role, cycle state, approval status, or available achievement data.
