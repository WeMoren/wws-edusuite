# WWS-EduSuite — Feature & Workflow Documentation Inventory

**Document status:** Working reference for the School Setup Manual & User Guide
**Product:** WWS-EduSuite
**Company:** WeMoren Web Services
**Repository:** WWS-EduSuite
**Audience:** Principals and authorised school staff
**Last consolidated:** 30 November 2026

---

## 1. Purpose and documentation scope

This inventory consolidates the previously completed frontend and backend feature reviews. It is the source reference for preparing the WWS-EduSuite School Setup Manual & User Guide.

The manual will explain how authorised school users configure and operate the school-facing application. It will not cover the separate WWS Platform Control Panel.

Each documented workflow should include:

1. Purpose of the feature.
2. Who can access or perform the task.
3. Prerequisites.
4. Exact navigation path.
5. Step-by-step instructions.
6. Information to enter and why it is needed.
7. Expected result.
8. Important consequences or restrictions.
9. Common problems and practical solutions.

Only verified functionality should be presented as available. Where a permission, workflow or behaviour has not been conclusively verified, the manual must avoid making assumptions.

## 2. Main navigation reference

The sidebar is defined in `client/src/data/sidebarMenu.js`. `Sidebar.jsx` filters the menu using the signed-in user's roles. Academic Analytics uses a separate access condition.

| Sidebar label | Route | Sidebar roles |
|---|---|---|
| Dashboard | `/dashboard` | Principal, School Admin, Exam Officer, Head Teacher, Accountant |
| Students | `/dashboard/students` | Principal, Exam Officer, Head Teacher |
| Student Progression | `/dashboard/student-progression` | Principal, School Admin, Exam Officer |
| Teacher | `/dashboard/teachers` | Principal, Exam Officer, Head Teacher |
| Classes | `/dashboard/classes` | Principal, Exam Officer, Head Teacher |
| Sections | `/dashboard/sections` | Principal, Exam Officer, Head Teacher |
| Academic Setup | `/dashboard/academic-setup` | Principal, School Admin |
| Attendance | `/dashboard/attendance` | Principal, Head Teacher, Exam Officer |
| Results | `/dashboard/results` | Principal, Exam Officer |
| Academic Analytics | `/dashboard/academic-analytics` | Principal, School Admin, Exam Officer; Head Teacher through the special access condition |
| Parents | `/dashboard/parents` | Principal |
| Accountant | `/dashboard/accountant` | Principal, Accountant |
| Library | `/dashboard/library` | Principal, Head Teacher |
| Reception | `/dashboard/reception` | Principal |
| Events | `/dashboard/events` | Principal, School Admin, Head Teacher |
| Staff Management | `/dashboard/staff` | Principal |
| Settings | `/dashboard/settings` | Principal, School Admin |
| School Fees | `/dashboard/school-fees` | Principal, School Admin |
| WWS Subscription | `/dashboard/subscription` | Principal, School Admin |

**Important permission distinction:** Sidebar visibility and frontend route access are not, by themselves, proof of backend authorisation. The application also uses backend permission middleware and role permissions. The manual must describe the verified user-facing access while avoiding claims that frontend visibility alone guarantees an operation is authorised.

## 3. Role and access reference

The application recognises these principal school roles:

- Principal
- School Admin
- Exam Officer
- Head Teacher
- Accountant

Role normalisation includes Admin → School Admin and Teacher → Head Teacher.

The reviewed permission configuration and routes establish the following broad access patterns:

| Area | Verified access pattern |
|---|---|
| School-wide administration | Principal |
| Academic setup | Principal, School Admin |
| Student records | Principal, Exam Officer and Head Teacher through the student route |
| Student progression | Principal, School Admin, Exam Officer |
| Promotion criteria | Principal and Exam Officer manage; School Admin view-only |
| Teachers, classes and sections | Principal, Exam Officer and Head Teacher |
| Attendance | Principal, Head Teacher and Exam Officer |
| Results | Principal and Exam Officer |
| Academic Analytics | Principal, School Admin, Exam Officer and Head Teacher through special access |
| Parents | Principal |
| Accountant | Principal and Accountant |
| Events | Principal, School Admin and Head Teacher |
| Staff Management | Principal |
| Settings | Principal and School Admin |
| School Fees | Principal and School Admin |
| WWS Subscription | Principal and School Admin |

The Principal has broad permission bypass in the reviewed permission middleware. Some areas have more specific backend permission requirements. Do not infer that a role can perform every action simply because it can open a page.

## 4. Dashboard

**Navigation:** Dashboard

The dashboard is the school's main landing area. The reviewed layout loads operational data only when the user has a valid authentication token and subscription access is allowed.

Settings and subscription routes are treated as exempt from the normal subscription-access gate in the dashboard layout. This is not proof that every related backend endpoint is globally exempt from subscription checks.

**Manual coverage:**
- Explain the dashboard as the starting point for school operations.
- Explain that available navigation depends on the signed-in role.
- Explain that restricted subscription access can affect operational data and features.
- Use screenshots captured from a real, appropriately prepared school account.

The exact dashboard cards and their current values should be documented only after capturing the final UI intended for publication.

## 5. Academic Setup

**Navigation:** Academic Setup
**Access:** Principal and School Admin

Academic Setup contains several configuration areas. These are separate save operations; the top-level **Save Academic Setup** button updates selected active academic levels and does not save every configuration section on the page.

### 5.1 Academic Levels
- Add a level with a name and category.
- Categories include Early Childhood, Early Years, Kindergarten, Primary, Junior Secondary and Senior Secondary.
- Existing levels can be reordered, edited and deleted.
- The level name and category are required.
- Level ordering is relevant to progression between levels.

### 5.2 Academic Sessions
- Add a session using its name and start/end dates.
- Mark a session as current.
- Existing sessions can be set as current, edited or deleted.
- The manual should explain the significance of the current academic session before users configure enrolments and financial periods.

### 5.3 Academic Terms
- Select the academic session.
- Enter the term name and start/end dates.
- Optionally mark the term as current.
- Terms are associated with the selected session.
- Existing terms can be set as current, edited or deleted.

### 5.4 Classes
- Select an academic session and academic level.
- Enter a class name if required; when blank, the level name is used.
- Add the class.
- Class setup is distinct from section setup.

### 5.5 Sections
- Select a class and provide a section name.
- A section belongs to a class.

### 5.6 Streams
- Enter stream name, stream code and optional description.
- Name and code are required; codes are stored in uppercase.
- A new stream is not automatically assigned to an academic level.
- Use **Assign Levels** to select one or more applicable Senior Secondary levels.
- At least one academic level must be assigned.

### 5.7 Subject Combinations
- Select a Senior Secondary academic level and an applicable stream.
- Enter the combination name and code.
- Use **Assign Subjects** to select subjects available for that level.
- A combination must have at least one subject assigned before it is useful for the relevant student/result workflows.

### 5.8 Subjects
- Enter subject name and code.
- Select a subject category: Core, Science, Art, Commercial, Humanities, Language, Vocational or Other.
- Assign at least one academic level.
- The Core subject option defaults to selected.
- Subject codes are stored in uppercase.
- Existing subjects can have their level assignments changed, but at least one level must remain assigned.

### 5.9 Result Settings
**Assessment Structure**
- Configure CAT and Exam maximum scores.
- Each value must be between 0 and 100.
- CAT and Exam must add up to exactly 100.
- Save using **Save Assessment Structure**.

**Grading System**
- Add grading rules with minimum score, maximum score, grade and remark.
- Ranges must stay within 0–100, minimum cannot exceed maximum, and ranges must not overlap.
- Existing rules can be edited or deleted.

**Important:** Do not tell users that the top-level **Save Academic Setup** button saves assessment structure, grading rules or every section. Each section has its own operation.

## 6. Students

**Navigation:** Students
**Access:** Principal, Exam Officer and Head Teacher through the reviewed route configuration.

### Main workflow
- Search and filter students by class, gender and academic status.
- The list supports Active, Inactive, Graduated and Transferred statuses.
- The reviewed list displays five records per page.
- Add a student with admission number, first name, last name and gender. Middle name is optional.
- For a student with a current-session enrolment, provide the academic session, level, class and section.
- For the exact level names SS 2 and SS 3, the relevant stream and subject combination are also required.

### Editing and enrolment
Student personal information and enrolment information are handled through separate requests. A successful student-record save does not necessarily mean a separate enrolment operation also succeeded.

### Student details
The details view displays student and academic information. Financial summaries and payment history are shown when the signed-in user has the necessary financial permission.

### Important consequences
- Deleting a student is a permanent deletion request and may be blocked by related records.
- Use the appropriate academic status when a former student's record needs to be retained.
- The manual must explain the distinction between creating a student record and enrolling that student in an academic session.

## 7. Student Progression

**Navigation:** Student Progression
**Access:** Principal, School Admin and Exam Officer.

This is a manually initiated batch workflow. Students are not automatically promoted.

### Workflow
1. Open Student Progression.
2. Select a source academic session.
3. Select a different destination academic session.
4. Prepare the list of eligible active students with active enrolments in the source session.
5. Review each student's proposed outcome.
6. Select the required destination placement where applicable.
7. Preview the progression and review criteria results and warnings.
8. Provide an override reason where the system requires one.
9. Review the confirmation and process the batch.

### Available outcomes
- Promote
- Repeat
- Graduate
- Transfer
- Withdraw

Promote places a student in the next academic level according to the configured academic-level order. Repeat retains the same level. Promote and Repeat require a valid destination placement.

### Promotion criteria
- Criteria can be configured by academic level or as a school-wide default.
- A level-specific configuration takes precedence over the school-wide default.
- Criteria include minimum session average, subject pass mark, minimum subjects passed, required terms and required subjects.
- Criteria configurations have a draft/edit, seal and activation lifecycle.
- Sealing a configuration does not automatically activate it.
- The evaluator uses finalized result documents authorised by both the Principal and Exam Officer.
- Missing required result data can make an evaluation incomplete.
- Overrides require a reason in the applicable cases. Principal bypass is supported; do not claim another role's backend override permission without confirming the relevant database permission grant.

### Processing consequences
- Processing is transactional.
- Promote and Repeat create destination enrolments.
- Graduate, Transfer and Withdraw do not create destination enrolments.
- Source enrolment and student statuses are updated according to the selected outcome.
- A destination financial account may be created for the first destination term when the required academic and fee configuration is available. It can be skipped if the required configuration is missing or ambiguous.

### History
The progression history shows processed batches, sessions, processing user/time and outcome counts. The reviewed interface initially loads the first 20 records.

## 8. Promotion Criteria Management

**Access:** Principal and Exam Officer can view, create and edit; School Admin is view-only under the reviewed permission migration.

### Workflow
- Open the promotion criteria management interface from Student Progression.
- Create a configuration for a school-wide default or a particular academic level.
- Enter the minimum session average, subject pass mark and minimum number of subjects passed.
- Select required academic terms and subjects.
- Save the draft.
- Edit while it remains unsealed.
- Seal the version when ready.
- Activate it separately.

The latest active sealed version is used for evaluation. The manual must make clear that creating or sealing a configuration is not the same as activating it.

## 9. Teachers

**Navigation:** Teacher
**Access:** Principal, Exam Officer and Head Teacher.

### Main workflow
- View and search teacher records.
- Add a teacher with Staff ID, first name, last name, subject, email, phone number and gender.
- Edit or delete a teacher record.
- The reviewed list supports searches by staff ID, name and subject, plus gender and subject filters.

**Important distinction:** Teachers and Staff Management are separate reviewed interfaces. Their underlying record relationship has not been conclusively established. The manual must not tell users that adding a teacher automatically creates a staff record, or vice versa.

## 10. Classes

**Navigation:** Classes
**Access:** Principal, Exam Officer and Head Teacher.

### Main workflow
- View and search classes.
- Filter by academic level.
- Add a class by selecting its academic session and academic level and entering a class-name suffix.
- Review the live class-name preview.
- Edit or delete a class where permitted.

The displayed class name is generated from the academic-level name and suffix. For example, Primary 4 plus suffix A produces Primary 4A.

Deletion constraints and all backend dependency behaviour were not fully reviewed. Avoid promising that any class can always be deleted.

## 11. Sections

**Navigation:** Sections
**Access:** Principal, Exam Officer and Head Teacher.

### Main workflow
- Search sections by section, class, teacher or room.
- Filter by class.
- Add a section by selecting its class and providing section name, class teacher, room and capacity.
- Edit or delete an existing section.

The interface requires the section's class, section name, class teacher, room and capacity. Backend deletion constraints were not fully reviewed.

## 12. Staff Management

**Navigation:** Staff Management
**Access:** Principal.

### Main workflow
- Add a staff record using Staff ID, first name, last name and staff position.
- Gender and official email can be provided.
- Teaching subject is required for the relevant teacher/head-teacher positions.
- Search existing staff by ID, name, email or position.
- Send an account invitation when an official email is available.
- Resend or invite again when the invitation status permits.
- Deactivate or reactivate staff records.

### Invitation statuses
- Not invited
- Pending
- Accepted
- Expired
- Invalidated

An official email is required before sending an invitation. Deactivation retains the staff record; the reviewed DELETE endpoint performs deactivation rather than permanent deletion.

## 13. Attendance

**Navigation:** Attendance
**Access:** Principal, Head Teacher and Exam Officer.

### Main workflow
1. Select an academic session.
2. Select an academic term.
3. Select the attendance date.
4. Select a class.
5. Review the students enrolled in that class for the selected session.
6. Mark each student Present or Absent.

Each selection is saved immediately through the attendance batch endpoint and the attendance data is refreshed.

### Attendance summary
- Total Students
- Present
- Absent
- Unmarked
- Attendance Rate

Unmarked students are not automatically counted as absent. The attendance rate is based on present students divided by total students.

The selected date, session, term and class are persisted in local storage. Changing the session clears the selected term and class; changing the term clears the class.

## 14. Results

**Navigation:** Results
**Access:** Principal and Exam Officer.

### Score entry
1. Select academic session.
2. Select academic term.
3. Select class and section.
4. Load results.
5. Enter or update CA and Exam scores for applicable subjects.
6. Save the relevant score records.

Assessment maximums come from the configured assessment structure. Blank score entries are skipped. Individual records are saved separately, so a multi-record operation may partially succeed.

For the exact academic level names SS 2 and SS 3, subject combinations determine the applicable subjects.

### Result document authorisation and finalisation
The reviewed workflow includes:
1. Create Result Draft.
2. Authorize as Principal.
3. Authorize as Exam Officer.
4. Finalize Result after both authorisations.
5. Download the Finalized Result.

The Principal authorises through the Principal-specific action. The Exam Officer authorisation action is available to the Principal or Exam Officer under the reviewed controller logic.

Finalisation requires all applicable subjects to be complete and the required grading rule to be available. The finalized document captures a snapshot, including relevant school details, results, attendance and rankings. The snapshot is immutable after finalisation.

### Downloads
- The regular result PDF uses currently loaded result data.
- The official finalized PDF is available only after finalisation and uses the finalized snapshot.

### Publication caveat
A frontend/backend discrepancy was identified in session-average term selection: the frontend sorts terms alphabetically and takes the first three, while the backend uses academic term display order 1, 2 and 3. This must be resolved or explicitly reviewed before publishing detailed result-calculation instructions. Do not describe the two calculations as identical until confirmed.

## 15. Academic Analytics

**Navigation:** Academic Analytics
**Access:** Principal, School Admin, Exam Officer and Head Teacher through the special sidebar access condition.

The page is included in the reviewed application route and access configuration. Its detailed metrics and calculation rules are not reproduced in this inventory because a complete workflow-level specification is not included in the consolidated findings.

Before writing detailed instructions for this page, confirm its final visible metrics and capture genuine screenshots. Do not invent metric definitions or calculation methods.

## 16. Parents

**Navigation:** Parents
**Access:** Principal in the reviewed frontend route and permission configuration.

### Main workflow
- View and search parent records and linked children.
- Add or edit a parent using first name, last name and phone number.
- Email and address are optional.
- Link one or more students if appropriate.
- Choose the relationship: Mother, Father, Guardian, Step-parent, Grandparent, Aunt, Uncle or Other.
- A parent record can be saved without linking a student.

The relationship selection applies to all students selected in that operation. Editing can replace the linked-student list when student IDs are supplied; an empty list unlinks all students.

### Important consequences
- Parent/student relationships are school-scoped.
- Deleting a parent removes its relationship records.
- Deleting a student also removes its parent relationship records.
- The manual should explain that linking a parent to a student is a separate association from creating the parent record.

## 17. Accountant

**Navigation:** Accountant
**Access:** Principal and Accountant.

The Accountant area manages school fee accounts, payments and expenses. It is separate from the WWS annual subscription billing page.

### Financial summary
The summary is based on the current academic session and current term where configured. It includes:
- Total Expected Fees
- Total Collected
- Outstanding Fees
- Total Expenses
- Net Balance
- Expected fees by academic level

### Student fee accounts
- Generate a current-term fee account for active students enrolled in the current session.
- Search and filter fee accounts by Fully Paid, Partially Paid and Unpaid status.
- Review expected, paid and outstanding amounts.

Generating fee accounts requires a current academic session and term, plus active student enrolments in that session.

### Record a payment
The payment form includes:
- Student
- Fee Account
- Amount
- Payment Date
- Payment Method
- Payment Reference
- Description

Payment methods include Cash, Bank Transfer, POS, Cheque, USSD and Other. Amount must be greater than zero and cannot exceed the outstanding amount.

### Correct a payment
A correction requires a reason. The reviewed interface restricts payment correction to the Principal.

### Expenses
The expense form includes expense name, amount, category, date, payment method and description. Academic session and term can be associated with an expense; a term is required when a session is selected. Unallocated expenses are supported.

Expense categories can be added, edited, deactivated and reactivated. Deactivation retains existing references.

### Receipts
The receipt PDF uses school profile and official information, including the relevant principal/accounting officer details, payment details, receipt identifier and signature/stamp areas.

**Manual caveat:** Do not document payment deletion as an available completed workflow. The reviewed frontend delete handler did not show a corresponding backend DELETE request. Receipt and payment diagnostic logging concerns were also identified for separate technical review; never include sensitive student or financial data in documentation screenshots.

## 18. School Fees

**Navigation:** School Fees
**Access:** Principal and School Admin.

This area configures fee structures; it does not record payments.

### Main workflow
- Select academic session, term and academic level.
- Enter a structure name.
- Add one or more fee items with unique names and non-negative amounts.
- Review the calculated total.
- Optionally mark the structure as current.
- Save the fee structure.
- Search and review existing structures.
- Edit or delete a structure where permitted.

The academic session, term and level are locked after the structure has been created. Deletion may be blocked when financial accounts reference the structure.

**Important distinction:** Fee structures define school charges. Accountants record student payments separately in the Accountant area.

## 19. Events

**Navigation:** Events
**Access:** Principal, School Admin and Head Teacher.

### Main workflow
- View school events.
- Add an event using a title and date.
- Edit an existing event.
- Delete an event.

The event title is required and limited to 200 characters. A valid event date is required. Event actions are school-scoped and logged in recent activity.

**Display caveat:** The interface labels the section Upcoming Events, but the reviewed backend returns all school events ordered by event date; it does not filter out past events. Avoid promising that past events are automatically hidden.

## 20. Settings

**Navigation:** Settings
**Access:** Principal and School Admin.

### 20.1 School Profile
The profile form includes:
- School Name
- School Motto
- Address
- Phone
- Email
- Website
- School Logo

School name and email are required by the backend. Email is validated and stored in lowercase. A supplied website must use HTTP or HTTPS. The logo is stored as a text value representing the image data URL in the reviewed flow.

### 20.2 Document Authorization
The interface configures school officials for:
- Principal
- Exam Officer
- Accounting Officer

Each official has a name and title. Digital signature and stamp images can be provided. The configured officials are used in relevant result documents and payment receipts.

The backend supports creating, updating and deleting official records, although the reviewed Settings interface does not expose a delete control.

### Important caveats
- Do not describe the image fields as a fully validated secure upload service. The reviewed implementation uses browser FileReader/base64 data and no dedicated upload validation service was established in the reviewed controllers.
- Do not claim that Settings endpoints are universally exempt from subscription enforcement. The reviewed routes require authentication, school context and permissions, but do not themselves show an explicit subscription middleware.
- School profile and document official information should be entered accurately because they appear on official school documents.

## 21. WWS Subscription

**Navigation:** WWS Subscription
**Access:** Principal and School Admin.

This page manages the school's annual subscription to WWS-EduSuite. It is not the school fee collection area.

### Subscription information
The page displays the plan, status, relevant trial/subscription dates and grace-period information. During a trial, remaining trial days are displayed.

### Annual billing calculation
The reviewed billing model uses:
- ₦1,200 per active enrolled student per year.
- A minimum annual fee of ₦60,000.
- Active students with active enrolments in the current academic session.
- The greater of the calculated per-student amount and the configured minimum.

A current academic session is required for the calculation.

### Payment workflow
1. Review the annual subscription quote.
2. Start checkout using the displayed payment action.
3. Complete the Paystack payment flow.
4. Return to WWS-EduSuite.
5. Confirm the payment status in the subscription page or payment history.

The server recalculates the amount when checkout is initiated. Payments are in NGN. Only one pending payment is allowed at a time.

### Payment history and verification
- Review payment date, reference, amount, method and status.
- Use **Verify payment** for a pending payment with a reference.
- An interrupted checkout should be checked against payment history before another payment is initiated.
- A successful verification updates the subscription and payment records.
- A reversed payment may require support; do not advise users to treat it as successful.

### Subscription renewal
A successful payment renews the annual subscription. If the current subscription is still active and has not expired, the renewal period begins at its existing end date; otherwise it begins at the current time. The configured grace period follows the subscription end date.

### Important distinction
WWS Subscription payments pay for use of the WWS-EduSuite platform. School fee payments collected from parents/students are recorded separately in Accountant.

## 22. Confirmed placeholders — exclude from operational instructions

The following are the only two modules confirmed as placeholders in the completed review.

### Library
**Navigation:** Library
**Sidebar access:** Principal and Head Teacher.

The reviewed page displays only a Library heading. No catalogue, book registration, borrowing, returning, search or backend library workflow was established.

### Reception
**Navigation:** Reception
**Sidebar access:** Principal.

The reviewed page displays only a Reception heading. No visitor registration, visitor log, check-in/check-out, appointment or backend reception workflow was established.

Do not write operational user instructions for these modules or imply that their workflows are available. They may be identified as placeholders in an internal product inventory, not presented as completed user features.

## 23. Known documentation and technical cautions

The following points must be handled before or during preparation of the public-facing manual:

1. **Academic Setup save behaviour:** The top-level Save Academic Setup action does not save every section. Explain each independent save action.
2. **Role visibility versus authorisation:** Distinguish sidebar visibility, frontend route checks and backend permissions.
3. **Student creation versus enrolment:** These are separate operations and can have separate outcomes.
4. **Teacher versus Staff records:** Do not assume that the two interfaces create or update the same underlying record.
5. **School Fees versus Accountant:** Fee structures configure charges; Accountant records payments and expenses.
6. **Student progression:** Progression is a manual, criteria-driven batch workflow, not automatic promotion.
7. **Promotion criteria lifecycle:** Draft, seal and activate are distinct actions.
8. **Results finalisation:** Both required authorisations and complete applicable scores are prerequisites.
9. **Result session-average discrepancy:** Frontend alphabetical term ordering differs from backend display-order calculation. Resolve or verify before documenting calculations.
10. **Attendance:** Unmarked students are not automatically absent; marking saves immediately.
11. **Events:** Past events are not filtered by the reviewed backend despite the Upcoming Events heading.
12. **Library and Reception:** These are confirmed placeholders and must not be described as working operational modules.
13. **Subscription interruptions:** Users should check payment history and verify a pending payment before attempting another checkout.
14. **Sensitive information:** Screenshots and examples must not expose real student records, financial details, passwords, tokens, API keys or private school data.

Technical defects and security observations belong in a separate engineering review. They must not be presented as user-facing product capabilities.

## 24. Manual production plan

The inventory is the first documentation deliverable. The next stages are:

### Stage 1 — Inventory consolidation
- Confirm this inventory against the already completed feature reviews.
- Resolve any wording or scope corrections.
- Do not repeat the feature audit without a specific identified gap.

### Stage 2 — Screenshot capture
Capture genuine screenshots from the running application using an appropriate demonstration account and safe demonstration data.

Capture the key screens and dialogs for:
- Dashboard and navigation
- Academic Setup sections
- Student registration and student details
- Classes and sections
- Teacher and staff workflows
- Attendance
- Results entry and authorisation
- Student Progression and Promotion Criteria
- Parents
- Accountant and receipts
- School Fees
- Events
- Settings and document authorisation
- WWS Subscription and payment history

Screenshots should show the real interface, be legible and avoid exposing private information. Do not fabricate screenshots or substitute illustrative mock-ups for actual application screens.

### Stage 3 — Write the School Setup Manual & User Guide
Organise the guide in the order a school would normally configure and operate WWS-EduSuite. Include role-specific instructions where necessary.

### Stage 4 — Review and publication
- Verify navigation labels and screenshots against the final application.
- Proofread every workflow.
- Add version, publication date and revision history.
- Prepare the PDF and online help-centre-ready content.
- Ensure that the guide link can later be incorporated into the school welcome email.

## 25. Branding and publication requirements

The finished guide must follow these requirements:

- Use the official WeMoren/WWS-EduSuite logo in appropriate branded placements, including the cover and selected headers, footers or section openings.
- Do not overcrowd pages with branding.
- Use the official brand palette rather than guessing colours.
- Use clear typography, consistent heading hierarchy, readable tables and restrained callouts.
- Preserve screenshot proportions and legibility.
- Include a version number, publication date and revision history.
- Keep the school-facing guide separate from the Platform Control Panel guide.

### Required page footer
Use a thin brand-coloured divider above the footer. Place:
- **WeMoren Web Services** at the far left.
- **WWS-EduSuite** at the far right.
- Page number in the centre, where practical.

### Required final-page author credit
The author's credit must appear at the very end of the guide, on the final page only:

**Author: Uwem Umoren**

*Founder of WeMoren Web Services*

Do not add an “About the Author” heading, biography or other author text. Do not place this credit on the cover or earlier pages.

---

**End of working inventory.**
