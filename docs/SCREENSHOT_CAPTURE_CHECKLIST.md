# WWS-EduSuite — School Setup Manual Screenshot Capture Checklist

**Purpose:** Plan and track genuine application screenshots for the School Setup Manual & User Guide.
**Status:** Ready for capture
**Related document:** `docs/FEATURE_WORKFLOW_INVENTORY.md`

---

## 1. Capture guidelines

Before capturing:

- Run the application in a stable local environment.
- Use a dedicated demonstration school and demonstration accounts.
- Use fictional student, parent, staff and financial information.
- Do not expose passwords, authentication tokens, API keys, private email addresses or real personal data.
- Use a consistent browser window size and zoom level.
- Keep the application sidebar visible when it helps establish the navigation path.
- Capture the actual application UI. Do not create mock screenshots or edit the interface to suggest functionality that does not exist.
- Capture dialogs in a separate image when their fields or instructions cannot be read clearly in the full-page screenshot.
- Avoid screenshots containing unnecessary browser developer tools, errors or unrelated desktop content.
- Save original screenshots without stretching or distorting them.
- Crop only where necessary to improve readability, without removing important context.

Recommended format: PNG.

## 2. File naming convention

Save screenshots in a dedicated folder:

`docs/screenshots/`

Use descriptive filenames in lowercase with hyphens. For example:

`01-dashboard-overview.png`

Keep the original screenshots in this folder. The manual can use selected images from it.

## 3. Screenshot checklist

Mark each item complete only after the screenshot has been captured and checked for readability and sensitive information.

### A. Dashboard and navigation

- [ ] `01-dashboard-overview.png` — Main dashboard after signing in.
- [ ] `02-sidebar-principal.png` — Principal navigation menu.
- [ ] `03-sidebar-school-admin.png` — School Admin navigation menu.
- [ ] `04-sidebar-exam-officer.png` — Exam Officer navigation menu.
- [ ] `05-sidebar-head-teacher.png` — Head Teacher navigation menu.
- [ ] `06-sidebar-accountant.png` — Accountant navigation menu.

Capture role menus only where the relevant demonstration accounts are available.

### B. Academic Setup

- [ ] `07-academic-setup-overview.png` — Academic Setup page and section navigation.
- [ ] `08-academic-levels.png` — Academic levels list and add-level form.
- [ ] `09-academic-sessions.png` — Academic sessions and current-session controls.
- [ ] `10-academic-terms.png` — Terms linked to an academic session.
- [ ] `11-academic-classes.png` — Class creation within Academic Setup.
- [ ] `12-academic-sections.png` — Section creation.
- [ ] `13-academic-streams.png` — Stream creation.
- [ ] `14-stream-level-assignment.png` — Assign Levels dialog.
- [ ] `15-subject-combinations.png` — Subject combination creation.
- [ ] `16-combination-subject-assignment.png` — Assign Subjects dialog.
- [ ] `17-subjects.png` — Subject creation and academic-level assignment.
- [ ] `18-assessment-structure.png` — CAT and Exam assessment structure.
- [ ] `19-grading-system.png` — Grading rules list and add/edit form.

### C. Students

- [ ] `20-students-list.png` — Student list, search and filters.
- [ ] `21-add-student-personal-details.png` — Student personal information form.
- [ ] `22-add-student-enrolment.png` — Academic session, level, class and section enrolment fields.
- [ ] `23-student-senior-secondary-fields.png` — Stream and subject-combination fields where applicable.
- [ ] `24-student-details.png` — Student details page using demonstration data.

### D. Classes, Sections and Teachers

- [ ] `25-classes-list.png` — Classes list and filters.
- [ ] `26-add-class.png` — Add Class dialog and generated class-name preview.
- [ ] `27-sections-list.png` — Sections list.
- [ ] `28-add-section.png` — Add Section dialog.
- [ ] `29-teachers-list.png` — Teacher list and filters.
- [ ] `30-add-teacher.png` — Add Teacher form.

### E. Staff Management

- [ ] `31-staff-management.png` — Staff list and statuses.
- [ ] `32-add-staff-member.png` — Add staff member form.
- [ ] `33-staff-invitation.png` — Invitation action or invitation status, using a safe demonstration account.

### F. Attendance

- [ ] `34-attendance-selection.png` — Session, term, date and class selection.
- [ ] `35-attendance-marking.png` — Student attendance list with Present and Absent controls.
- [ ] `36-attendance-summary.png` — Attendance totals, unmarked count and attendance rate.

### G. Results

- [ ] `37-results-selection.png` — Session, term, class and section selection.
- [ ] `38-results-score-entry.png` — CA and Exam score-entry interface.
- [ ] `39-result-draft.png` — Result document draft and status.
- [ ] `40-result-authorisation.png` — Authorisation status showing the two required roles.
- [ ] `41-finalized-result.png` — Finalized result document view or genuine PDF preview.

Do not use incomplete or unapproved results as examples of a finalized document.

### H. Student Progression and Promotion Criteria

- [ ] `42-student-progression-overview.png` — Student Progression page.
- [ ] `43-progression-session-selection.png` — Source and destination session selection.
- [ ] `44-progression-outcomes.png` — Student outcome selection.
- [ ] `45-progression-preview.png` — Criteria evaluation and progression preview.
- [ ] `46-progression-confirmation.png` — Confirmation before processing.
- [ ] `47-progression-history.png` — Processed progression history.
- [ ] `48-promotion-criteria.png` — Promotion criteria configuration.
- [ ] `49-promotion-criteria-lifecycle.png` — Draft, sealed and active status where available.

Do not process a real student's progression merely to obtain a screenshot. Use demonstration records.

### I. Academic Analytics

- [ ] `50-academic-analytics.png` — Academic Analytics overview with safe demonstration data.

Capture only metrics and labels that are actually displayed by the running application.

### J. Parents

- [ ] `51-parents-list.png` — Parent list and linked children.
- [ ] `52-add-parent.png` — Add Parent form.
- [ ] `53-link-students-to-parent.png` — Student linking and relationship selection.

### K. School Fees

- [ ] `54-school-fees-overview.png` — Fee structures list and summary.
- [ ] `55-create-fee-structure.png` — Session, term, level and structure name.
- [ ] `56-fee-structure-items.png` — Fee items and calculated total.
- [ ] `57-fee-structure-status.png` — Current and non-current structure display.

### L. Accountant

- [ ] `58-accountant-overview.png` — Financial summary cards.
- [ ] `59-student-fee-accounts.png` — Student fee accounts and payment statuses.
- [ ] `60-generate-fee-account.png` — Generate Current-Term Fee Account action.
- [ ] `61-record-payment.png` — Record Payment form.
- [ ] `62-payment-history.png` — Recent transactions and filters.
- [ ] `63-payment-receipt.png` — Demonstration payment receipt PDF.
- [ ] `64-record-expense.png` — Add Expense form.
- [ ] `65-expense-categories.png` — Expense category management.

Use fictional payment references and amounts. Ensure the receipt contains no real student or school financial information.

### M. Events

- [ ] `66-events-overview.png` — Events page and event list.
- [ ] `67-add-event.png` — Add Event dialog.
- [ ] `68-edit-event.png` — Edit Event dialog, if useful for the guide.

### N. Settings

- [ ] `69-settings-school-profile.png` — School Profile form.
- [ ] `70-school-logo-preview.png` — School logo preview using a demonstration logo.
- [ ] `71-document-authorization.png` — Principal, Exam Officer and Accounting Officer settings.
- [ ] `72-signature-stamp-preview.png` — Signature and stamp previews using demonstration images.

Never include real officials' signatures or private contact information in public documentation screenshots.

### O. WWS Subscription

- [ ] `73-subscription-overview.png` — Subscription plan and status.
- [ ] `74-subscription-billing-details.png` — Billing quote and annual calculation.
- [ ] `75-subscription-payment-history.png` — Payment history and statuses.
- [ ] `76-pending-payment-verification.png` — Verify payment action where a safe demonstration state is available.

Do not initiate a real charge or expose a live payment reference for documentation purposes.

## 4. Screenshot quality review

Before accepting each screenshot, check:

- [ ] The correct page and navigation context are visible.
- [ ] Text, labels and form fields are readable.
- [ ] No sensitive or real personal information is exposed.
- [ ] The screenshot shows the actual current application.
- [ ] No unrelated dialog or overlay obscures the important content.
- [ ] The filename describes the screenshot.
- [ ] The screenshot is saved in `docs/screenshots/`.

## 5. Capture progress

Keep this checklist as the capture tracker. Do not mark screenshots complete until the corresponding files have been saved and reviewed.

If a screen or dialog is unavailable, leave its checkbox unchecked and report it for review. Do not substitute a fabricated image.

## 6. Modules intentionally excluded

Library and Reception are confirmed placeholders in the reviewed application. They are intentionally excluded from operational screenshot capture and user instructions.

---

**End of screenshot capture checklist.**
