![WeMoren Web Services](../client/public/images/WeMoren-Web%20Services-Logo-transp.png)

# WWS-EduSuite
## School Setup Manual & User Guide

**Version:** 1.0 — Draft
**Prepared:** 4 December 2026
**Developed by:** WeMoren Web Services

---

## Document information

| Item | Details |
|---|---|
| Product | WWS-EduSuite |
| Document | School Setup Manual & User Guide |
| Intended audience | Principals and authorised school staff |
| Version | 1.0 — Draft for review |
| Prepared by | WeMoren Web Services |

### Revision history

| Version | Date | Description |
|---|---|---|
| 1.0 | 4 December 2026 | Initial user-guide draft |

---

## Welcome to WWS-EduSuite

WWS-EduSuite brings important school administration and academic activities together in one application. This guide explains how authorised school users can configure their school's academic structure and use the available tools for everyday school operations.

This guide covers the school-facing application only. It does not cover the separate WWS Platform Control Panel.

### How to use this guide

- Follow the setup chapters in sequence when configuring a school for the first time.
- Check the **Who can access this?** note before starting a task. Available menus and actions depend on the signed-in user's role and permissions.
- Complete the stated prerequisites before saving information or processing a workflow.
- Read **Important notes** carefully before actions that affect student enrolments, results, payments or records.
- Screenshots help identify the relevant page or control. Your school's data and dashboard figures may differ.

### School roles

WWS-EduSuite uses the following school roles:

- **Principal** — provides overall school oversight and has access to a broad range of school functions.
- **School Admin** — handles permitted administrative and configuration tasks.
- **Exam Officer** — works with academic records, attendance, results and other permitted academic functions.
- **Head Teacher** — works with permitted teaching, class and attendance functions.
- **Accountant** — handles permitted school financial operations.

A menu item being visible does not necessarily mean every action on that page is available to that user. Some actions require additional permissions. If an action is unavailable, ask the school's Principal or system administrator to confirm the user's assigned access.

---

## 1. Getting started

### 1.1 Sign in

1. Open the WWS-EduSuite school application using the web address provided by your school.
2. Enter the sign-in details associated with your school account.
3. Sign in and wait for the school dashboard to load.
4. If access is denied, confirm that you are using the correct school account and that the account is active. Contact your school's authorised administrator if the problem continues.

Keep your password private. Do not share sign-in details in screenshots, support messages or this guide.

### 1.2 Understand the dashboard

The Dashboard is the main landing page after sign-in. It provides an overview of school information and operational activity available to the signed-in user.

![WWS-EduSuite dashboard overview](screenshots/01-dashboard-overview.png)

The dashboard and sidebar can differ by role. An Accountant, for example, sees financial tools permitted for that role, while academic and administrative users may see different navigation options.

### 1.3 Recommended first-time setup sequence

For a newly configured school, the following order helps keep related records consistent:

1. Complete the school profile and document-authorisation details.
2. Configure academic levels, sessions and terms.
3. Create classes and sections for the relevant academic session.
4. Configure streams, subject combinations and subjects where applicable.
5. Set assessment and grading rules before entering results.
6. Add staff and teacher records as required.
7. Register students and create their academic enrolments.
8. Configure school fee structures, then prepare student fee accounts through the Accountant module.
9. Add parents and link them to students where appropriate.
10. Begin daily attendance, academic and administrative operations.

Some schools may already have records configured. Review existing information before creating duplicates.

---

## 2. Academic Setup

**Who can access this?** Principal and School Admin. Some individual actions may also depend on the user's permissions.

**Navigation:** Sidebar → **Academic Setup**.

Academic Setup defines the academic structure used by classes, student enrolments, attendance, results and other school workflows.

![Academic Setup overview](screenshots/07-academic-setup-overview.png)

> **Important:** The page contains separate configuration sections. Save each section using its own save or add action. The top-level **Save Academic Setup** action updates the selected active academic levels; it does not save every section on the page.

### 2.1 Academic levels

Academic levels describe the stages of education offered by the school.

1. Open **Academic Levels** in Academic Setup.
2. Add the academic level name.
3. Select the appropriate category, such as Early Childhood, Early Years, Kindergarten, Primary, Junior Secondary or Senior Secondary.
4. Save the level.
5. Repeat for each level offered by the school.
6. Review the list and use the available edit, delete or reorder controls when changes are needed.

![Academic levels](screenshots/08-academic-levels.png)

**Important notes**
- A level requires a name and category.
- Review the order of levels because student progression uses the configured academic-level order.
- Avoid deleting a level already referenced by school records unless you have confirmed the effect and the application permits the change.

### 2.2 Academic sessions

An academic session represents a school year or academic cycle.

1. Open **Academic Sessions**.
2. Enter the session name.
3. Set the session start date and end date.
4. Save the session.
5. Mark the appropriate session as current when it should be used for current school operations.
6. Review the session list and edit or delete records only when appropriate.

![Academic session](screenshots/09-academic-session.png)

**Important notes**
- The current session is used by workflows such as student enrolment and financial account preparation.
- Confirm the dates and current-session selection before registering students or generating accounts.

### 2.3 Academic terms

Terms divide an academic session into its reporting periods.

1. Open **Academic Terms**.
2. Select the academic session to which the term belongs.
3. Enter the term name and its start and end dates.
4. Save the term.
5. Mark the term as current when appropriate.
6. Repeat for the remaining terms in the session.

![Academic terms](screenshots/10-academic-terms.png)

Make sure each term belongs to the correct session and that the dates reflect the school's approved calendar.

### 2.4 Classes

Classes are created for an academic session and academic level.

1. Open **Classes** in Academic Setup.
2. Select the academic session.
3. Select the academic level.
4. Enter a class name or suffix if required by the form. Where no name is supplied, the application may use the level name as the default.
5. Add the class.
6. Repeat for the classes required under each level.

![Classes](screenshots/11-classes.png)

Check the selected session and level before adding a class.

### 2.5 Sections

Sections divide a class into groups, where the school uses them.

1. Open **Sections** in Academic Setup.
2. Select the class.
3. Enter the section name.
4. Save or add the section.
5. Repeat for other sections required by the school.

![Sections](screenshots/12-sections.png)

The separate Sections page may also provide fields for a class teacher, room and capacity. Complete those fields when they are relevant to the school's organisation.

### 2.6 Streams

Streams are used to organise Senior Secondary academic pathways.

1. Open **Streams**.
2. Enter the stream name and code.
3. Enter a description if required.
4. Save the stream.
5. Use **Assign Levels** to associate the stream with one or more Senior Secondary academic levels.
6. Save the level assignments.

![Streams](screenshots/13-streams.png)

**Important notes**
- Stream name and code are required.
- Stream codes are stored in uppercase.
- Creating a stream does not automatically assign it to an academic level. Complete the level assignment separately.

### 2.7 Subject combinations

Subject combinations define the subject package available to a Senior Secondary stream.

1. Open **Subject Combinations**.
2. Select the Senior Secondary academic level.
3. Select the stream.
4. Enter the combination name and code.
5. Select the subjects that belong to the combination.
6. Save the combination.

![Subject combinations](screenshots/14-subject-combination.png)

At least one subject must be included. Confirm that the selected level and stream are correct before saving.

### 2.8 Subjects and academic-level assignments

Subjects are the learning areas offered by the school.

1. Open the subject configuration area.
2. Enter the subject name and code.
3. Select the appropriate category. Available categories include Core, Science, Art, Commercial, Humanities, Language, Vocational and Other.
4. Assign the subject to at least one academic level.
5. Save the subject and its assignments.
6. Review the subject list and confirm that each subject is assigned to the intended levels.

![Assign subjects to academic levels](screenshots/15-assign-subjects-and-subjectsto-academic-level.png)

**Important notes**
- Subject codes are stored in uppercase.
- Core is selected by default where applicable.
- At least one academic-level assignment must remain for a subject.
- For Senior Secondary students, the selected subject combination determines the applicable subjects.

### 2.9 Assessment settings

Assessment settings define the maximum marks available for continuous assessment (CAT) and examinations.

1. Open the assessment settings section.
2. Enter the maximum CAT score.
3. Enter the maximum examination score.
4. Confirm that each value is between 0 and 100.
5. Confirm that the two maximums add up to exactly 100.
6. Save the assessment settings.

![Assessment and grading](screenshots/16-assessment-and-grading.png)

Save assessment settings independently from the other Academic Setup sections. Configure these values before entering student scores.

### 2.10 Grading rules

Grading rules determine the grade and remark associated with a score range.

1. Open the grading rules section.
2. Enter the minimum score and maximum score for the grade.
3. Enter the grade label and its remark.
4. Confirm that both score limits are between 0 and 100.
5. Confirm that the minimum score does not exceed the maximum score.
6. Ensure that grading ranges do not overlap.
7. Save the grading rule and repeat for the remaining grades.

Review the complete grading scale before results are entered or finalised. Incomplete or overlapping ranges can prevent the intended grade from being applied.

---

## 3. Student Management

**Who can access this?** Principal, Exam Officer and Head Teacher.

**Navigation:** Sidebar → **Students**.

The Students module allows authorised users to register students, review student records and manage their academic enrolments.

![Students list](screenshots/17-students-list.png)

### 3.1 Find and review students

1. Open **Students**.
2. Use the search field to find a student by the available identifying information.
3. Use the class, gender or status filters to narrow the list.
4. Select a student to open the student's details.
5. Use the pagination controls to move through the student list.

Available student status filters include Active, Inactive, Graduated and Transferred. The list displays five records per page.

### 3.2 Register a new student

1. Open the Students page.
2. Select the option to add a student.
3. Enter the student's admission number.
4. Enter the student's first name and last name.
5. Select the student's gender.
6. Enter the middle name if applicable.
7. Complete the remaining available personal or enrolment information as required by the form.
8. Save the student record.

![Add student personal details and enrolment](screenshots/18-add-student-personal-details-and-enrollment.png)

The admission number, first name, last name and gender are required for registration.

### 3.3 Enrol the student in an academic session

Registering a student and enrolling that student are separate operations.

For a current-session enrolment, provide the required academic placement information:

1. Select the academic session.
2. Select the academic level.
3. Select the class.
4. Select the section.
5. For students in the exact Senior Secondary levels **SS 2** or **SS 3**, also select the applicable stream and subject combination.
6. Review the information and submit the enrolment.

![Senior Secondary student details](screenshots/19-student-senior-secondary-details.png)

**Important notes**
- The student record and enrolment are saved through separate operations. One may succeed even if the other fails.
- If registration succeeds but enrolment fails, check the student record before trying again. Complete the missing enrolment rather than registering the same student a second time.
- Confirm the current academic session and class placement before submitting.
- Senior Secondary stream and subject-combination requirements apply to the exact levels SS 2 and SS 3.

### 3.4 View student details

1. Find the student in the Students list.
2. Open the student's record.
3. Review the available personal and academic information.
4. Where permitted, review the student's financial summary and payment history.

![Student details](screenshots/20-student-details.png)

Financial information is permission-controlled. A user who cannot see financial summaries or payment history should contact the Principal or the authorised administrator.

### 3.5 Student record management

Keep student records accurate and up to date. Before changing a student's status or other identifying information, confirm the change with the appropriate school authority.

**Important notes**
- Permanent deletion may be blocked when other records are linked to the student.
- Use the available student status options when a student leaves or changes school status, rather than assuming that permanent deletion is appropriate.
- Check the student's enrolment and related records before making changes.

---

## 4. Student Progression

- **School Admin** — handles permitted administrative and configuration tasks.
- **Exam Officer** — works with academic records, attendance, results and other permitted academic functions.

**Navigation:** Sidebar → **Student Progression**.

Student Progression is used to process student outcomes when moving from one academic session to another. It is a manual, criteria-driven batch workflow. Students are not promoted automatically.

![Promotion criteria management](screenshots/45-student-progression-promotion-criteria.png)

### 4.1 Understand progression outcomes

The progression process supports these outcomes:

- **Promote** — move the student to the next academic level in the configured level order.
- **Repeat** — keep the student at the same academic level in the destination session.
- **Graduate** — record the student as having completed the relevant stage.
- **Transfer** — record a transfer outcome.
- **Withdraw** — record a withdrawal outcome.

Promote and Repeat outcomes require a destination placement. Other outcomes do not create a destination enrolment through this workflow.

### 4.2 Prepare a progression batch

Before starting, confirm that:

- The source academic session is correct.
- A different destination academic session exists.
- Students have active enrolments in the source session.
- Required results have been completed and authorised.
- Promotion criteria are configured and active where they are to be used.

To prepare a batch:

1. Open **Student Progression**.
2. Select the source academic session.
3. Select a different destination academic session.
4. Prepare the eligible students.
5. Review the students and their proposed progression outcomes.
6. Check the destination placement for each student who will be promoted or asked to repeat.
7. Review any criteria results, warnings or incomplete evaluations before proceeding.

![Student progression academic session](screenshots/46-student-progression-academic-session.png)

### 4.3 Review and process student outcomes

1. Review each student's proposed outcome.
2. Confirm the destination academic level, class and other required placement details for Promote or Repeat.
3. Review any warning or override requirement shown by the application.
4. Where an override is permitted and required, enter the reason.
5. Review the batch summary carefully.
6. Confirm and process the batch only when the proposed outcomes and placements are correct.

**Important notes**
- Progression is a batch operation. Review the complete proposed batch before confirming it.
- Promotion follows the configured academic-level order. Check that the order is correct in Academic Setup.
- Repeat keeps the student at the same academic level.
- Overrides may require a reason and depend on the user's permissions.
- Processing updates source enrolment and student status information. Promote and Repeat create destination enrolments; other outcomes do not.
- The application may create a destination financial account for the first destination term when the required academic and fee configuration is available. This may be skipped when that information is missing or ambiguous.

### 4.4 Review progression history

After processing, use the progression history to review completed batches.

The history includes information such as the source and destination sessions, the user and processing time, and outcome counts. The history initially displays the most recent 20 records.

---

## 5. Promotion Criteria

**Who can access this?** Principal and Exam Officer can manage and review criteria. School Admin has view-only access.

**Navigation:** Sidebar → **Student Progression** → **Promotion Criteria Management**.

Promotion criteria provide the academic rules used when evaluating students for progression.

![Promotion criteria management](screenshots/45-student-progression-promotion-criteria.png)

### 5.1 Configure promotion criteria

Criteria can include:

- Minimum session average.
- Subject pass mark.
- Minimum number of subjects passed.
- Required terms.
- Required subjects.

The school-wide default criteria can be supplemented by level-specific criteria. A level-specific configuration takes precedence for that level.

1. Open Promotion Criteria Management.
2. Review the existing school-wide criteria.
3. Create or edit the criteria required by the school.
4. Where necessary, configure criteria for a particular academic level.
5. Review all values before saving the draft.

### 5.2 Draft, seal and activate criteria

Promotion criteria follow separate lifecycle actions:

1. **Draft:** Create or edit the criteria while the version is unsealed.
2. **Seal:** Seal the reviewed version so it can no longer be edited.
3. **Activate:** Activate the sealed version for use.

Sealing and activating are different actions. Sealing a version does not automatically make it active. The latest active, sealed version is the one used for progression evaluation.

**Important notes**
- Confirm the criteria with the school's academic leadership before sealing.
- Evaluation uses finalised result documents authorised by the Principal and Exam Officer.
- Missing or incomplete result information may cause an evaluation to be incomplete.
- Do not assume a student has failed a criterion simply because required academic data is unavailable.
- Override actions depend on permissions. The Principal has a supported bypass; do not assume other roles can override criteria without the necessary permission.

---

## 6. Teacher Management

**Who can access this?** Principal, Exam Officer and Head Teacher.

**Navigation:** Sidebar → **Teacher**.

The Teacher module provides a dedicated interface for teacher records.

![Teacher list](screenshots/21-staff-list.png)

### 6.1 Find and manage teacher records

1. Open **Teacher**.
2. Search for the teacher using the available list controls.
3. Review the teacher's record.
4. Use the available add or edit controls to maintain teacher information.
5. Delete a record only when appropriate and permitted.

### 6.2 Add a teacher

1. Select the option to add a teacher.
2. Enter the Staff ID.
3. Enter the teacher's first name and last name.
4. Select the subject.
5. Enter the email address and phone number.
6. Select the gender.
7. Review the information and save the record.

**Important notes**
- Staff ID, first name, last name and subject are required fields in the reviewed workflow.
- The Teacher module and Staff Management module are separate interfaces. Do not assume that creating a record in one automatically creates or updates a record in the other.
- Teacher account invitations are handled through the separate Staff Management workflow where applicable.

---

## 7. Classes and Sections

Classes and Sections are also available as separate sidebar pages. These pages provide additional ways to manage the class and section records configured for the school.

### 7.1 Manage classes

**Who can access this?** Principal, Exam Officer and Head Teacher.

**Navigation:** Sidebar → **Classes**.

![Classes](screenshots/11-classes.png)

1. Open **Classes**.
2. Search for a class or filter the list by academic level.
3. To add a class, select the academic session and academic level.
4. Enter the class-name suffix or other required class name.
5. Review the live class-name preview, where available.
6. Save the class.
7. Use the available edit controls to update a class when necessary.

For example, selecting **Primary 4** and entering **A** can produce the class name **Primary 4A**.

### 7.2 Manage sections

**Who can access this?** Principal, Exam Officer and Head Teacher.

**Navigation:** Sidebar → **Sections**.

![Sections](screenshots/12-sections.png)

1. Open **Sections**.
2. Select the class to which the section belongs.
3. Enter the section name.
4. Assign a class teacher if appropriate.
5. Enter the room and capacity where applicable.
6. Save the section.
7. Review the section list and use the available edit controls when changes are needed.

**Important notes**
- Make sure the class belongs to the intended academic session.
- Check existing class and section records before creating duplicates.
- Changes or deletion may be restricted when related school records exist.

---

## 8. Staff Management

**Who can access this?** Principal.

**Navigation:** Sidebar → **Staff Management**.

Staff Management is used to maintain the school's staff records and manage staff account invitations.

![Staff management list](screenshots/21-staff-list.png)

### 8.1 Add a staff record

1. Open **Staff Management**.
2. Select the option to add staff.
3. Enter the staff ID.
4. Enter the first name and last name.
5. Enter the staff position.
6. Complete optional information such as gender and email where applicable.
7. For relevant teaching or Head Teacher positions, provide the required teaching subject.
8. Review the details and save the record.

![Add staff](screenshots/22-add-staff.png)

### 8.2 Invite a staff member

Where an account invitation is available:

1. Confirm that the staff member's official email address is correct.
2. Use the invitation action provided for the staff record.
3. Review the invitation status in Staff Management.
4. If an invitation needs to be sent again, use the available resend action.

Invitation statuses can include:

- **Not invited**
- **Pending**
- **Accepted**
- **Expired**
- **Invalidated**

An invitation is associated with the staff member's official email address. Verify the address before sending or resending an invitation.

### 8.3 Deactivate or reactivate staff

1. Find the staff member in Staff Management.
2. Review the staff record.
3. Use the available deactivate or reactivate action as appropriate.
4. Confirm the action if prompted.

**Important notes**
- Deactivation is not the same as permanent deletion. The reviewed delete endpoint deactivates the staff record.
- Staff Management is available to the Principal through the reviewed sidebar access.
- Do not assume that a staff record and a Teacher-module record are automatically synchronised.


---

## 9. Attendance Management

**Who can access this?** Principal, Head Teacher and Exam Officer.

**Navigation:** Sidebar → **Attendance**.

Attendance allows authorised users to record and review student attendance for a selected academic session, term, date and class.

![Attendance overview](screenshots/23-attendance-overview.png)

### 9.1 Select the attendance group

1. Open **Attendance**.
2. Select the academic session.
3. Select the term.
4. Select the attendance date.
5. Select the class.
6. Review the enrolled students displayed for the selected group.

Confirm that the session, term, date and class are correct before marking attendance.

### 9.2 Mark student attendance

1. Review the student list.
2. Mark each student as **Present** or **Absent**.
3. Review the selections.
4. Save or apply the attendance selection using the available control.
5. Wait for the save operation to complete before navigating away.
6. Refresh or revisit the attendance view to confirm the saved records.

The application saves attendance selections immediately through its batch operation. Treat each selection as a saved change.

### 9.3 Understand attendance summaries

The attendance overview provides the following information:

- **Total:** Number of students in the selected attendance group.
- **Present:** Number marked present.
- **Absent:** Number marked absent.
- **Unmarked:** Number without an attendance selection.
- **Attendance rate:** Present students as a proportion of the total.

An unmarked student is not automatically counted as absent. Review and complete outstanding attendance selections rather than assuming that unmarked means absent.

### 9.4 Change the attendance selection

The application remembers some attendance selections locally.

- Changing the academic session clears the selected term and class.
- Changing the term clears the selected class.

After changing a selection, confirm the date and class before marking attendance again.

**Important notes**
- Confirm the date and class before saving.
- Do not leave students unmarked if the attendance record is expected to be complete.
- Allow each save operation to finish before changing the selected group.
- Review the summary after marking attendance to identify unmarked records.

---

## 10. Results Management

**Who can access this?** Principal and Exam Officer.

**Navigation:** Sidebar → **Results**.

The Results module supports score entry, draft result preparation, authorisation and finalisation.

![Results overview](screenshots/24-results-overview.png)

### 10.1 Select the result group

1. Open **Results**.
2. Select the academic session.
3. Select the term.
4. Select the class.
5. Select the section.
6. Load the students and applicable subjects for the selected group.

Confirm the selected academic period and class before entering scores.

### 10.2 Enter and save scores

![Result entry and draft results](screenshots/25-result-entry-and-draft-results.png)

1. Find the student whose scores you want to enter or update.
2. Review the applicable subject.
3. Enter the Continuous Assessment (CAT) score.
4. Enter the Examination score.
5. Check that each score is within the maximum configured in Academic Setup.
6. Save the record.
7. Repeat for the remaining students and subjects.
8. Review the saved scores before preparing a result document.

**Important notes**
- The maximum CAT and Examination scores come from the school's assessment settings.
- Save operations are performed per record. When saving multiple records, some may succeed while others fail.
- Check the result of each save operation and correct any unsuccessful records.
- Blank score fields are skipped; do not assume a blank field is treated as a score of zero.
- For SS 2 and SS 3, the student's subject combination determines the applicable subjects.

### 10.3 Create a result draft

After entering and reviewing the applicable scores:

1. Select the appropriate class and section.
2. Use **Create Result Draft**.
3. Review the generated draft.
4. Check that the students, subjects and scores are correct.
5. Resolve missing or incomplete information before requesting authorisation.

A draft is not the same as a finalised result document. It must pass through the required authorisation and finalisation stages.

### 10.4 Authorise and finalise a result

The result-document workflow uses separate actions:

1. **Create Result Draft** — prepares the draft result document.
2. **Principal Authorisation** — the Principal reviews and authorises the draft.
3. **Exam Officer Authorisation** — the Exam Officer reviews and authorises the draft.
4. **Finalise Result** — completes the result document after the required checks and authorisations.
5. **Download Finalised Result** — downloads the completed official result document.

![Published results and approval](screenshots/26-published-results-and-approval.png)

**Important notes**
- Both required authorisations must be completed before finalisation.
- Finalisation requires all applicable subjects to be complete and the grading rules to be valid.
- The Principal-specific authorisation action is available to the Principal. The Exam Officer authorisation action is available to the Principal or Exam Officer under the reviewed workflow.
- A finalised result is an immutable snapshot. It includes the school details, results, attendance and rankings captured at finalisation.
- Review the document carefully before finalising because the finalised snapshot cannot be edited like an ordinary draft.
- A regular result PDF generated from currently loaded data is not the same as the official finalised result PDF.

### 10.5 Download result documents

Use the appropriate download action for the document you need:

- Use the regular result download for a document generated from the currently loaded result data.
- Use **Download Finalised Result** for the official finalised result document after the workflow is complete.

Check the academic session, term, class and section before downloading.

---

## 11. Academic Analytics

- **School Admin** — handles permitted administrative and configuration tasks.
- **Exam Officer** — works with academic records, attendance, results and other permitted academic functions.

**Navigation:** Sidebar → **Academic Analytics**.

Academic Analytics provides an overview of academic performance and related reporting information.

![Academic Analytics overview](screenshots/27-academic-analytics-overview.png)

### 11.1 Review academic performance

1. Open **Academic Analytics**.
2. Review the performance overview displayed on the page.
3. Use the available breakdowns to examine the information presented.
4. Review the performance categories and comparisons shown by the application.

![Academic performance breakdown](screenshots/28-academic-analytics-performance-breakdown.png)

### 11.2 Review data coverage

![Academic Analytics data coverage](screenshots/29-academic-analytics-data-coverage.png)

1. Open the data coverage section.
2. Review the coverage information displayed.
3. Identify areas where the available academic records may be incomplete.
4. Where necessary, return to the relevant academic workflow to complete missing information.

**Important notes**
- The analytics page reflects the records available to the application.
- Complete and accurate student enrolments, attendance and result records support more useful reporting.
- The precise calculation rules for every displayed metric are not described here because they have not been independently verified for this guide.
- Access to the page does not necessarily grant permission to perform every related academic operation.

---


---

## 12. Parent Management

**Who can access this?** Principal.

**Navigation:** Sidebar → **Parents**.

The Parents module allows the school to maintain parent and guardian records and associate them with students.

![Parents list](screenshots/30-parents-list.png)

### 12.1 Add a parent or guardian

1. Open **Parents**.
2. Select the option to add a parent.
3. Enter the parent's first name.
4. Enter the parent's last name.
5. Enter a phone number.
6. Optionally provide an email address and residential address.
7. Select the student or students to associate with the parent, where applicable.
8. Choose the appropriate relationship.
9. Review the information and save.

![Add parent](screenshots/31-add-parent.png)

The available relationship options include:

- Mother
- Father
- Guardian
- Step-parent
- Grandparent
- Aunt
- Uncle
- Other

**Required information:** First name, last name and phone number.

Email address, residential address and student association are optional.

### 12.2 Link parents to students

A parent can be associated with one or more students.

1. Open the parent record or parent form.
2. Select the relevant student or students.
3. Choose the relationship.
4. Save the changes.

The selected relationship applies to all students selected in that operation.

A parent record can be saved without linking a student. You can establish the association later.

### 12.3 Edit a parent record

1. Find the parent in the Parents list.
2. Open the edit action.
3. Update the relevant contact details.
4. Review the student associations.
5. Save the changes.

When editing the student associations, the selected list replaces the previous list. Saving an empty student list removes all student associations for that parent.

**Important notes**
- Check the parent's phone number and name before saving.
- Confirm the correct students are linked.
- Removing a parent record also removes its parent-student relationship records.
- Deleting a student also removes its associated parent-student relationships. Avoid deletion unless the school has confirmed that it is appropriate.

---

## 13. Accountant and Financial Records

**Who can access this?** Principal and Accountant.

**Navigation:** Sidebar → **Accountant**.

The Accountant module supports school fee account generation, payment recording, expense management and financial summaries.

This module handles school finances. It is separate from the school's annual WWS-EduSuite platform subscription.

![Accountant dashboard](screenshots/33-accountant-dashboard.png)

### 13.1 Understand the financial summary

The dashboard provides a financial overview for the current academic session and term. Information may include:

- Expected fees
- Collected fees
- Outstanding fees
- Expenses
- Net balance
- Expected fees by academic level

![Accountant financial summary](screenshots/34-accountant-financial-summary.png)

Review the selected academic period when interpreting the figures. The financial summary is tied to the current session and term.

### 13.2 Generate student fee accounts

Before recording student fee payments, the school may need to generate fee accounts for the relevant students.

1. Confirm that the correct academic session is active.
2. Confirm that the correct term is selected.
3. Ensure the relevant students have active enrolments in the current session.
4. Open the fee-account generation area.
5. Use the available action to generate accounts for active students.
6. Review the generated accounts.

Account generation requires a current academic session and term. It applies to active students with active enrolments in the current session.

### 13.3 Review fee account statuses

The Accountant module supports filtering fee accounts by payment status:

- **Fully Paid** — the account has been paid in full.
- **Partially Paid** — some payment has been recorded, but an outstanding balance remains.
- **Unpaid** — no payment has been recorded against the account.

Use these filters to identify accounts that require follow-up.

### 13.4 Record a student fee payment

1. Find the student's fee account.
2. Open the payment-recording action.
3. Confirm the student and fee account.
4. Enter the payment amount.
5. Enter the payment date.
6. Select the payment method.
7. Enter a reference where applicable.
8. Add a description if needed.
9. Review the details and save the payment.

Available payment methods include:

- Cash
- Bank Transfer
- POS
- Cheque
- USSD
- Other

**Payment rules**
- The payment amount must be greater than zero.
- The payment amount cannot exceed the outstanding balance.
- Confirm the account and amount before saving.
- Use the appropriate reference information to support payment reconciliation.

### 13.5 Correct a recorded payment

If a recorded payment needs correction, use the available correction workflow and provide a reason.

Payment correction is restricted to the Principal.

Before confirming a correction, verify the original payment, the intended change and the reason for the correction.

### 13.6 Record school expenses

![Recent transactions and expenses](screenshots/36-accountant-recent-transactions-and-expenses.png)

1. Open the expenses area.
2. Select the option to add an expense.
3. Enter the expense name.
4. Enter the amount.
5. Select an expense category.
6. Enter the date.
7. Select the payment method.
8. Add a description where necessary.
9. Optionally associate the expense with an academic session and term.
10. Review and save.

Expense records can be unallocated to a particular session or term. If an academic session is selected, a term must also be selected.

### 13.7 Manage expense categories

The application supports adding, editing, deactivating and reactivating expense categories.

Use clear category names so that school expenses can be organised consistently.

### 13.8 Receipts and financial records

Receipts use the school's official profile information. Ensure the school profile and document-authorisation information are accurate before producing official financial documents.

**Important notes**
- School fee payments and expenses belong to the Accountant workflow.
- WWS-EduSuite subscription payments are not student school fee payments.
- Verify the student, fee account, outstanding balance and payment details before recording a transaction.
- Payment correction requires a reason and Principal access.
- Keep appropriate supporting records for financial transactions.

---

## 14. Events Management

**Who can access this?** Principal, School Admin and Head Teacher.

**Navigation:** Sidebar → **Events**.

The Events module allows authorised users to create, review, update and remove school event records.

![Events overview](screenshots/37-events-overview.png)

### 14.1 Add a school event

1. Open **Events**.
2. Select the option to add an event.
3. Enter the event title.
4. Select the event date.
5. Complete any other available fields.
6. Review the details and save.

![Add event](screenshots/38-add-event.png)

The event title and date are required. The title can contain up to 200 characters.

### 14.2 Edit or remove an event

1. Find the event in the list.
2. Open the relevant edit or delete action.
3. For an edit, update the details and save.
4. For a deletion, confirm that the correct event has been selected before proceeding.

### 14.3 Review the events list

The events list is organised by event date. It can include both upcoming and past events, even though the page may use the label **Upcoming Events**.

Do not assume that an event missing from the future calendar is deleted; check the full list and its dates.

**Important notes**
- Use descriptive event titles.
- Confirm the date before saving.
- Review an event before deleting it.
- Past events may remain visible in the list.

---


---

## 15. School Settings

**Who can access this?** Principal and School Admin.

**Navigation:** Sidebar → **Settings**.

School Settings contains the school's profile information and the official details used in generated school documents.

### 15.1 Update the school profile

![School profile settings](screenshots/40-settings-school-profile.png)

1. Open **Settings**.
2. Open the **School Profile** section.
3. Review the school name.
4. Enter or update the school motto.
5. Enter the school's address.
6. Enter the official phone number.
7. Enter the school's email address.
8. Enter the website address, if available.
9. Add or update the school logo using the available logo control.
10. Review the information and save.

The school name and email address are required. The email address is stored in lowercase. If a website is provided, use a valid address beginning with `http://` or `https://`.

**Recommendations**
- Use the school's official name consistently across the application.
- Provide a monitored school email address and active phone number.
- Check the address and contact details carefully because they may appear on official documents.
- Use an appropriate school logo with a clear appearance.

### 15.2 Configure document authorisation details

![Document authorisation settings](screenshots/41-settings-document-authorization.png)

The Document Authorization section stores the official names, titles and signature or stamp details used in supported school documents.

The available official roles include:

- Principal
- Exam Officer
- Accounting Officer

To update an official's details:

1. Open **Settings**.
2. Navigate to **Document Authorization**.
3. Select the official role to update.
4. Enter the official's name.
5. Enter the official's title.
6. Add or update the digital signature or stamp using the available controls.
7. Review the details and save.

These details may be used in generated result documents and receipts.

**Important notes**
- Confirm that the correct person is assigned to each official role.
- Use the name and title that should appear on school documents.
- Obtain the appropriate approval before adding an official's signature or stamp.
- Review generated documents after changing authorisation details.

---

## 16. School Fees Configuration

**Who can access this?** Principal and School Admin.

**Navigation:** Sidebar → **School Fees**.

The School Fees module is used to configure fee structures for academic sessions, terms and academic levels.

It defines the fees that students may be expected to pay. It is different from the Accountant module, which handles fee accounts, payment records and expenses.

![Create school fee structure](screenshots/42-school-fees-create-structure.png)

### 16.1 Create a fee structure

1. Open **School Fees**.
2. Select the academic session.
3. Select the term.
4. Select the academic level.
5. Enter a name for the fee structure.
6. Add the fee items.
7. Give each item a clear name.
8. Enter the amount for each item.
9. Review the calculated total.
10. Set whether the structure should be marked as current, where applicable.
11. Review and save the structure.

### 16.2 Understand fee items and totals

A fee structure can contain multiple fee items.

For each item:

- Provide a unique item name within the structure.
- Enter a non-negative amount.
- Review the item before saving.

The application calculates the total from the configured fee items.

Use clear and consistent names for items such as tuition, development fees or other school-approved charges.

### 16.3 Review and edit fee structures

![School fee structures list](screenshots/43-school-fees-structures-list.png)

1. Open the fee structures list.
2. Find the structure you want to review.
3. Open the edit action.
4. Update the permitted details and fee items.
5. Review the total and save.

The academic session, term and academic level selected when a structure is created are locked after creation.

### 16.4 Delete a fee structure

Use the delete action only after confirming that the correct structure has been selected.

A structure may not be deletable if student fee accounts already reference it.

**Important notes**
- School Fees configures fee structures; it does not record student payments.
- Use the Accountant module to generate fee accounts and record payments.
- Check the session, term and academic level before creating a structure.
- Avoid creating duplicate structures for the same purpose.
- Confirm whether a structure should be marked current before saving.

---

## 17. WWS-EduSuite Subscription

**Who can access this?** Principal and School Admin.

**Navigation:** Sidebar → **WWS Subscription**.

The WWS Subscription section displays the school's annual subscription information and provides access to subscription payment.

This is the school's payment for using the WWS-EduSuite platform. It is not a school fee, student payment or expense.

![WWS subscription overview](screenshots/44-wws-subscription-overview.png)

### 17.1 Understand the annual subscription

The annual subscription is calculated using the number of active students enrolled in the current academic session, subject to the platform's minimum annual charge.

The current pricing configuration is:

- **Rate:** ₦1,200 per active enrolled student per year.
- **Minimum annual subscription:** ₦60,000.

The calculated annual amount is compared with the minimum charge. The higher amount applies.

The current academic session must be configured so that the platform can determine the applicable active enrolments.

### 17.2 Review subscription information

1. Open **WWS Subscription**.
2. Review the subscription status.
3. Check the subscription amount displayed.
4. Review the relevant subscription dates and payment history.
5. Confirm that the displayed information relates to the correct school.

Subscription access may have an active period and a configured grace period. If access is restricted, follow the subscription page's available payment or support instructions.

### 17.3 Pay the subscription

1. Open **WWS Subscription**.
2. Review the amount due.
3. Select the available payment action.
4. Continue to the Paystack checkout.
5. Complete the payment using the available payment options.
6. Return to WWS-EduSuite after checkout.
7. Review the subscription page and payment history to confirm the result.

The server recalculates the subscription amount rather than relying solely on an amount supplied by the browser. Only one pending subscription payment is allowed at a time.

### 17.4 Verify a payment

If checkout is interrupted, delayed or does not immediately show a successful result:

1. Return to the WWS Subscription page.
2. Open the payment history.
3. Look for the payment reference.
4. Use the available verification action for a pending payment.
5. Wait for the verification result.
6. Confirm the subscription status before attempting another payment.

Do not immediately start another payment simply because the browser did not display a confirmation page.

If a payment is reversed or remains unresolved, contact WWS support with the payment reference and relevant transaction information.

### 17.5 Understand renewal dates

A successful subscription payment renews the school's annual subscription.

- If the existing subscription is active and has not expired, the renewal period begins from its existing end date.
- If the subscription is expired, the new period begins from the payment date.
- Any configured grace period follows the subscription end date.

Always review the updated subscription dates after a successful payment.

**Important notes**
- WWS Subscription is separate from student school fees.
- Confirm the payment amount before proceeding to checkout.
- Check payment history before retrying an interrupted payment.
- Keep the payment reference for support and reconciliation.
- Do not share payment credentials or sensitive authentication information with anyone.

---


---

## 18. Troubleshooting and Frequently Asked Questions

This section covers common situations users may encounter while working with WWS-EduSuite.

### 18.1 I cannot see a menu item

Menu visibility depends on the role assigned to your account and the access provided by the school.

What to do:

1. Confirm that you are signed in with the correct account.
2. Check that your account has the role required for the module.
3. Ask the Principal or School Admin to review your access if the module should be available to you.
4. Sign out and sign in again if your access was recently changed.

Some operations may require additional permissions even when the menu or page is visible.

### 18.2 I cannot find a student

1. Open the Students module.
2. Review the available search and filter controls.
3. Confirm the student's name and other identifying information.
4. Check that the student has been registered in the school.
5. Confirm that the student has the expected enrolment for the academic session.

Creating a student record and enrolling that student into an academic session are separate steps. A student may exist in the school records without having the enrolment required for a particular academic workflow.

### 18.3 A student is missing from a class or attendance list

Check the student's enrolment and the selected academic session, term and class.

Also confirm that the correct section is selected where the page provides a section filter.

### 18.4 I cannot see the expected subjects

Review the academic setup:

- Confirm that the subjects have been created.
- Confirm that the subjects are assigned to the appropriate academic level.
- Check the student's subject combination where applicable, particularly for SS 2 and SS 3.
- Confirm that the correct class and academic period are selected.

### 18.5 Attendance figures do not match my expectations

Review the selected date, session, term and class.

Remember that unmarked students are not automatically counted as absent. Check the unmarked figure and complete the attendance selections where necessary.

### 18.6 I cannot finalise a result

Check that:

1. The correct session, term, class and section are selected.
2. All applicable subjects have the required scores.
3. The scores are within the configured maximum values.
4. The grading rules are correctly configured.
5. The required Principal and Exam Officer authorisations have been completed.

Review the draft and resolve incomplete records before attempting finalisation again.

### 18.7 A payment is not showing as successful

For a school fee payment, check the relevant student fee account and transaction records.

For a WWS subscription payment:

1. Open WWS Subscription.
2. Review the payment history.
3. Check the transaction reference.
4. Use the available verification action if the payment is pending.
5. Contact WWS support if the transaction remains unresolved or has been reversed.

Avoid making another payment until you have checked the status of the original transaction.

### 18.8 I cannot save a record

Check the following:

- Required fields have been completed.
- Amounts and scores are within the permitted values.
- The selected academic session and term are valid.
- The information is in the expected format.
- Your account has permission to perform the operation.
- Your internet connection is stable.

If the problem continues, note the module, action, approximate time and any error message. Share these details with the authorised school administrator or WWS support.

### 18.9 A page is not loading correctly

1. Check your internet connection.
2. Refresh the page.
3. Sign out and sign in again if necessary.
4. Confirm that your school subscription access is active or within its permitted grace period.
5. Contact support if the issue continues.

Do not repeatedly submit a payment or financial transaction when the outcome of an earlier attempt is uncertain.

---

## 19. Getting Help and Contacting Support

For assistance with WWS-EduSuite, contact the school's designated administrator or the WWS support team through the official support channel provided to your school.

When reporting an issue, include:

- School name.
- Your role in the school.
- The module where the issue occurred.
- What you were trying to do.
- The steps taken before the issue appeared.
- The exact error message, if one was displayed.
- The approximate date and time of the issue.
- A screenshot where appropriate and where it does not expose confidential student or financial information.

For payment-related enquiries, include the transaction reference and payment date.

**Protect your account and school information**
- Never send your password, one-time password or payment card details to support.
- Do not share another user's login credentials.
- Only share student or financial information through an approved and appropriate support channel.
- Follow your school's data protection and record-handling procedures.

---

## 20. Glossary

| Term | Meaning |
|---|---|
| Academic Session | The school's academic year or session. |
| Term | A division of an academic session. |
| Academic Level | A stage of education, such as Primary or Senior Secondary. |
| Class | A class group within an academic level. |
| Section | A subdivision of a class. |
| Stream | An additional grouping within the school's academic structure, where used. |
| Subject | An academic subject offered by the school. |
| Subject Combination | The selected set of subjects applicable to a student or class, where supported. |
| Enrolment | A student's registration into an academic session. |
| CAT | Continuous Assessment Test or assessment component. |
| Examination Score | The score recorded for the examination component. |
| Grading Rules | The school's configured rules for interpreting assessment scores. |
| Attendance Rate | The proportion of students marked present out of the total attendance group. |
| Unmarked Attendance | An attendance record that has not been marked present or absent. |
| Result Draft | A prepared result document that has not completed the authorisation and finalisation workflow. |
| Authorisation | An approval action performed by an authorised school official. |
| Finalised Result | The completed, immutable result snapshot produced after the required workflow. |
| Fee Structure | A configured collection of fee items and amounts for an academic period and level. |
| Fee Account | A student's account used to track applicable school fees and payments. |
| Outstanding Balance | The amount remaining unpaid on a fee account. |
| Expense | A recorded school expenditure. |
| Platform Subscription | The school's annual payment for access to WWS-EduSuite. |
| Grace Period | A configured period following subscription expiry during which permitted access may continue. |

---

## Appendix A. Module and Role Reference

The following table summarises the normal role access for the main school modules. Access to individual operations may require additional permissions.

- **School Admin** — handles permitted administrative and configuration tasks.
- **Exam Officer** — works with academic records, attendance, results and other permitted academic functions.
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard | Yes | Yes | Yes | Yes | Yes |
| Students | Yes | — | Yes | Yes | — |
| Student Progression | Yes | Yes | Yes | — | — |
| Teacher | Yes | — | Yes | Yes | — |
| Classes | Yes | — | Yes | Yes | — |
| Sections | Yes | — | Yes | Yes | — |
| Academic Setup | Yes | Yes | — | — | — |
| Attendance | Yes | — | Yes | Yes | — |
| Results | Yes | — | Yes | — | — |
| Academic Analytics | Yes | Yes | Yes | Special access | — |
| Parents | Yes | — | — | — | — |
| Accountant | Yes | — | — | — | Yes |
| Events | Yes | Yes | — | Yes | — |
| Staff Management | Yes | — | — | — | — |
| Settings | Yes | Yes | — | — | — |
| School Fees | Yes | Yes | — | — | — |
| WWS Subscription | Yes | Yes | — | — | — |

**Role notes**
- The Principal has broad school-level access and performs designated approval actions.
- School Admin supports school configuration and administration.
- Exam Officer handles designated examination and result workflows.
- Head Teacher has access to selected academic and operational modules.
- Accountant handles the school's financial records.
- Academic Analytics has a separate Head Teacher access condition.
- Library and Reception may appear in navigation, but their operational workflows are not covered in this guide because those pages are currently placeholders.

---

## Appendix B. Recommended First-Time Setup Checklist

Use this checklist when preparing a school for its first operational use of WWS-EduSuite.

### School profile and access
- [ ] Confirm the Principal account.
- [ ] Confirm the appropriate staff roles and access.
- [ ] Complete the school profile.
- [ ] Add the official school logo.
- [ ] Configure document authorisation details.

### Academic configuration
- [ ] Create or confirm the academic session.
- [ ] Configure the academic terms.
- [ ] Confirm academic levels.
- [ ] Create classes.
- [ ] Configure sections and streams where required.
- [ ] Create subjects.
- [ ] Assign subjects to the appropriate academic levels.
- [ ] Configure subject combinations where applicable.
- [ ] Configure assessment settings.
- [ ] Configure grading rules.

### Student and staff records
- [ ] Register students.
- [ ] Complete the required student enrolments.
- [ ] Review student class and section assignments.
- [ ] Register teacher records.
- [ ] Complete staff records.
- [ ] Add parent and guardian records where required.
- [ ] Link parents to the appropriate students.

### Academic operations
- [ ] Review student progression settings and criteria.
- [ ] Confirm the current academic session for progression.
- [ ] Review attendance procedures with authorised staff.
- [ ] Confirm the result-entry and authorisation workflow.
- [ ] Review Academic Analytics after relevant records are available.

### Finance and subscription
- [ ] Configure school fee structures.
- [ ] Confirm the current session and term.
- [ ] Generate student fee accounts where required.
- [ ] Review payment-recording procedures with the Accountant.
- [ ] Configure expense categories.
- [ ] Confirm the WWS-EduSuite subscription status.

### Ongoing administration
- [ ] Review school events.
- [ ] Keep school profile and official details current.
- [ ] Review attendance and results regularly.
- [ ] Reconcile fee payments and expenses.
- [ ] Review subscription dates before renewal is due.

---

## Appendix C. Important Workflow Reminders

1. **Student registration and enrolment are separate.** Confirm both where a workflow requires an active enrolment.
2. **Progression is a deliberate administrative process.** Students are not automatically promoted simply because a new session is created.
3. **Promotion criteria have distinct stages.** Drafting, sealing and activating criteria are separate actions.
4. **Teacher records and staff records serve different workflows.** Use the appropriate module for the record you need to manage.
5. **School Fees and Accountant are separate.** Configure fee structures in School Fees; manage fee accounts and transactions in Accountant.
6. **Attendance is saved as selections are made.** Review the saved records and distinguish unmarked students from absent students.
7. **Result finalisation is an approval workflow.** Complete the required authorisations and checks before finalising.
8. **A finalised result is an immutable snapshot.** Review the draft carefully before completing the workflow.
9. **WWS Subscription is not a school fee.** It is the annual platform subscription.
10. **Verify uncertain payments before retrying.** Check transaction history and references first.

---

## Document Information

**Document:** WWS-EduSuite School Setup Manual & User Guide
**Version:** 1.0 — Draft
**Prepared:** 4 December 2026
**Product:** WWS-EduSuite
**Publisher:** WeMoren Web Services

This guide describes the school-facing WWS-EduSuite workflows covered in this release. Screens and available actions may change as the product evolves. Schools should use the current application interface and official support guidance where a later release differs from this document.
