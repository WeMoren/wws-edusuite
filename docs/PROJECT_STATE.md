# WWS-EduSuite PROJECT STATE

> Living project handoff document. Update this file at major checkpoints so WWS-EduSuite can continue cleanly across ChatGPT conversations.

## 1. PROJECT IDENTITY

**Product:** WWS-EduSuite  
**Company / Brand:** WEMOREN WEB SERVICES  
**Product type:** School management SaaS  
**Goal:** Build a production-ready, sellable school management platform.

### Stack

**Frontend**
- Vite + React
- React Router
- Plain CSS
- No Tailwind
- Arrow-function components preferred

**Backend**
- Node.js + Express
- PostgreSQL
- JavaScript / ES modules
- JWT authentication
- Argon2id password hashing
- HttpOnly cookies
- Paystack for WWS-EduSuite subscription payments

**Repository**
- Root: `C:/Users/USER/Desktop/WWS-EduSuite`
- Frontend: `client`
- Backend: `server`
- Git branch: `master`
- Remote: `origin`
- Preferred push: `git push -u origin master`

## 2. DEVELOPMENT WORKING STYLE

- Work sequentially and cleanly.
- Prefer exact-file edits.
- Test meaningful changes before moving on.
- Avoid unnecessary redesigns or architecture changes.
- Use `NotificationDialog` / `ConfirmDialog`, not browser alert/confirm/prompt.
- Temporary `localStorage` is acceptable during frontend testing.
- Before frontend-backend integration, audit and remove temporary localStorage/demo truth sources.
- Commit meaningful milestones to Git.
- In a new ChatGPT conversation, use this file as the primary handoff.

## 3. BACKEND STATUS

Completed:
- Express setup
- PostgreSQL connection
- Environment configuration
- Git ignore
- Authentication
- Authorization
- School registration
- User registration
- Subscription data model/API
- Subscription lifecycle service
- Student CRUD
- Academic Session CRUD
- Academic Level CRUD
- Class CRUD
- Section CRUD
- Student Enrollment CRUD

Runtime:
- Express: port `5000`
- PostgreSQL DB: `wws_edusuite`
- PostgreSQL port: `5432`
- Development PostgreSQL version: 18.x

Key packages:
- express
- pg
- dotenv
- argon2
- cookie-parser
- cors
- jsonwebtoken
- nodemon

## 4. DATABASE MIGRATIONS 001–016

### 001 — `schools`
Tenant table. Key fields:
- `id UUID PRIMARY KEY`
- `name`
- `slug` unique
- `email` unique
- `phone`
- `address`
- `logo_url`
- `status` (`active`, `suspended`)
- timestamps

### 002 — `users`
School-scoped users. Key fields:
- `id`
- `school_id`
- first/last name
- email
- password hash
- status
- timestamps

Constraint:
`UNIQUE (school_id, email)`

### 003 — `roles`
Global role catalogue:
- `id`
- `name` unique
- `description`

### 004 — `user_roles`
Many-to-many `users ↔ roles`.
Primary key: `(user_id, role_id)`.

### 005 — `permissions`
Permission catalogue:
- `resource`
- `action`
- `description`

Constraint:
`UNIQUE (resource, action)`

### 006 — permission seeds
Existing resources:
- students
- teachers
- classes
- sections
- academicSetup
- attendance
- results
- accountant
- settings

Results also has `download`.

### 007 — `role_permissions`
Many-to-many `roles ↔ permissions`.
Primary key: `(role_id, permission_id)`.

### 008 — role/permission assignments
- **Admin:** full access to current modules.
- **Exam Officer:** student/academic read access plus results view/create/edit/download.
- **Teacher:** student/academic read access plus attendance view/create/edit.
- **Accountant:** accountant view/create/edit/delete.

Existing financial-related permission resource is `accountant`.

### 009 — subscription billing
Creates:
- `subscription_plans`
- `subscriptions`
- `subscription_payments`

IMPORTANT: WWS-EduSuite subscription payments are separate from school/student fee payments. Never reuse `subscription_payments` for school fees.

### 010 — `academic_sessions`
Key fields:
- `id`
- `school_id`
- `name`
- `start_date`
- `end_date`
- `is_current`

Constraints:
- unique session name per school
- only one current session per school
- valid date range

### 011 — `academic_levels`
Key fields:
- `id`
- `school_id`
- `name`
- `category`
- `display_order`

Level name unique per school.

### 012 — `classes`
Key fields:
- `school_id`
- `academic_session_id`
- `academic_level_id`
- `name`

A class belongs to one school, session, and academic level.

Unique:
`school + session + academic level + name`

### 013 — `sections`
Key fields:
- `school_id`
- `class_id`
- `name`
- `class_teacher_id`
- `room`
- `capacity`

A section belongs to a class.

### 014 — `students`
Key fields:
- `id`
- `school_id`
- `admission_no`
- first/middle/last name
- gender
- date of birth
- phone
- email
- address
- status
- timestamps

Admission number unique per school.

### 015 — `student_enrollments`
Key fields:
- `school_id`
- `student_id`
- `academic_session_id`
- `class_id`
- `section_id`
- `status`
- `enrolled_at`
- timestamps

Constraint:
`UNIQUE (student_id, academic_session_id)`

Academic level is derived through:
`student_enrollments.class_id → classes.academic_level_id`

Do not duplicate `academic_level_id` unnecessarily.

### 016 — `teachers`
Key fields:
- `school_id`
- `user_id`
- `staff_id`
- `subject`
- `gender`
- timestamps

Teacher user and staff IDs are unique per school.

## 5. IMPORTANT RELATIONSHIPS

Tenant:
`schools → school-owned records`

Academic:
`schools → academic_sessions → classes → sections`

Level:
`classes → academic_levels`

Student:
`schools → students → student_enrollments → academic_sessions/classes/sections`

Academic level for an enrollment:
`student_enrollments.class_id → classes.academic_level_id`

## 6. SUBSCRIPTION BUSINESS RULES

Locked:
- ₦1,200 per active/enrolled student/year
- ₦60,000 minimum annual subscription
- 30-day free trial
- No setup fee
- Trial has full access and no student limit
- After trial expiration without payment, access becomes restricted
- Data retained
- Reactivation through Paystack
- Only WWS-EduSuite subscription payments are processed by the app

## 7. SCHOOL/STUDENT FEE ACCOUNTING RULES

Locked:
- WWS-EduSuite does **not** process school/student fee payments.
- Schools choose their own payment channels: cash, transfer, POS, cheque, USSD, external platforms, etc.
- Accountant records every payment received in WWS-EduSuite.
- WWS-EduSuite records the accounting fact, updates the student balance, and generates a receipt.

## 8. FINANCIAL SYSTEM ARCHITECTURE

Approved lean model:

`Fee Structure → Student Financial Account → Payments → Balance → Receipt`

Do not add unnecessary financial subsystems.

## 9. FEE STRUCTURE RULES

A fee structure belongs to:

`School + Academic Session + Term + Academic Level`

Example:
- Tuition — ₦150,000
- Sports — ₦20,000
- Development — ₦50,000
- ICT — ₦30,000
- Other — ₦100,000
- Total — ₦350,000

The school defines individual components. The system calculates total from the items. Total is not manually entered as an independent value.

## 10. FEE STRUCTURE HISTORY / VERSIONING

Locked:
- Fee structures are historical/versioned.
- Never silently overwrite a structure already used for student financial records.
- Existing financial records retain the historical structure/version.
- New eligible students use the current applicable structure.
- Unused structures may be corrected.
- Financial history must remain stable.

## 11. STUDENT FINANCIAL ACCOUNT RULES

When a student is enrolled:
- If an applicable fee structure exists for that enrollment's session + term + academic level, the system can create the student's financial account.
- If no applicable structure exists, do not invent an amount.
- If a structure is created later, a controlled action can generate accounts for eligible existing students.

## 12. PAYMENT ALLOCATION

Locked:
Payments reduce the student's **overall balance**.

Example:
- Total due: ₦180,000
- Payment: ₦100,000
- Outstanding: ₦80,000

No component-level payment allocation for now.

## 13. STUDENT ADJUSTMENTS

Currently **not implemented**.

Do not add separate scholarship, discount, waiver, or adjustment subsystems unless explicitly reopened.

## 14. SPECIAL STUDENT FEE ARRANGEMENTS

Not modeled. School-specific arrangements remain the school's operational responsibility.

## 15. CLASS/SECTION TRANSFERS AND PROMOTIONS

Do not build special financial rules for these at this stage. Financial records work from existing enrollment/account data.

## 16. RECEIPTS

Eventually show:
- receipt number
- date
- student
- gender
- admission number
- class
- fee purpose
- fee breakdown
- total due
- amount paid
- outstanding balance
- payment method
- payment reference
- description
- accounting authorization

## 17. DOCUMENT AUTHORIZATION

Centralized School Officials / Document Authorization is the source of truth.

**Results**
- Principal
- Exam Officer

Digital assets optional; physical signature/stamp spaces always available.

**Payment receipts**
- Principal
- Accounting Officer

Digital assets optional; physical signature/stamp spaces always available.

## 18. RESULTS RULES

Locked:
- Per-term student position
- Class position
- Academic-level position
- Class position spans the whole class, including sections
- Academic-level position spans all combinations in that level
- Third-term session overall uses Term 1 + Term 2 + Term 3 average
- Attendance percentage on results
- SS2/SS3 use selected subject combinations
- Unoffered subjects do not count as zero
- Unoffered subjects do not enter the denominator
- Unoffered subject cells display hyphens and are not editable
- SS1 remains level-wide
- Competition ranking for ties

Results currently work with stable level IDs rather than level-name string checks. Previous issue involved names such as `SS 2` / `SS 3`.

Tested behavior:
- combinations work
- unoffered subjects excluded
- totals/averages/rankings correct
- PDFs work
- result authorization included

## 19. FRONTEND STATUS

Completed / near-complete:
- Dashboard
- Attendance
- Results
- Academic Setup
- Accountant payments
- Accountant expenses
- Payment receipt
- Settings
- Staff login
- Role-based sidebar
- Landing page
- WWS logo

Library currently held.

## 20. FRONTEND AUTH

Desired production login:
- email
- password
- “Welcome back”
- “Register your school”

No school ID field and no role dropdown.

Backend should return school ID, role, and JWT/session information.

Development accounts:
- `admin@wwstestschool.com`
- `teacher@wwstestschool.com`
- `accountant@wwstestschool.com`
- `examofficer@wwstestschool.com`

Role-based sidebar filtering works.

## 21. SETTINGS / DOCUMENT AUTHORIZATION

Current officials:
- Principal
- Exam Officer
- Accounting Officer

Each stores:
- name
- title
- signature
- stamp

Frontend currently stores uploaded image assets as data URLs for testing.

## 22. ACCOUNTANT / RECEIPT FRONTEND

Receipt currently includes:
- receipt number
- date
- student
- gender
- admission number
- class
- amount paid
- payment method
- description

Receipt authorization:
- Principal
- Accounting Officer

Previous class-undefined bug was fixed by passing class name from `StudentTable` into `PaymentReceipt`.

## 23. FRONTEND LOCALSTORAGE

Temporary localStorage/demo truth sources remain during testing.

Known areas:
- AuthContext / currentUser
- Settings / schoolProfile
- document authorization
- module persistence

Before backend integration:
1. Audit localStorage usage.
2. Identify demo truth sources.
3. Replace them with backend/API state.
4. Remove temporary/demo fallbacks where appropriate.

## 24. GIT CHECKPOINTS

Important historical commits:
- `fec7d9a` — Connectd backend to PostgreSQL
- `78cf9ff` — configured environment variable
- `56daf31` — chore: add gitignore
- `8121056` — added WWS-EduSuite logo
- `f939194` — Completed landing page
- `c11e364` — Support multi-combination senior secondary results

## 25. CURRENT FINANCIAL DEVELOPMENT POSITION

### Completed
- Existing migrations 001–016 inspected.
- Financial architecture agreed.
- Financial business rules agreed.
- No financial migration created yet.

### Current task
**Migration 017 — Fee Structures**

Planned tables:
- `fee_structures`
- `fee_structure_items`

Fee structure association:
- school
- academic session
- term
- academic level
- version/history information

Fee structure item:
- name
- amount
- description

Total is calculated from items.

### Schema item still to verify
The 001–016 migration contents reviewed in the working conversation did **not show a `terms` table**.

Before creating Migration 017, identify the actual existing term table/schema. Do not invent a `terms` table or foreign key.

## 26. NEXT BUILD SEQUENCE

1. Migration 017 — Fee Structures + Fee Structure Items
2. Migration 018 — Student Financial Accounts
3. Migration 019 — Payments
4. Financial service/API layer
5. Fee Structure backend endpoints
6. Student Financial Account endpoints
7. Payment recording endpoints
8. Receipt generation/API
9. Frontend financial module
10. Backend/frontend integration
11. Financial testing
12. Paystack remains separate for WWS-EduSuite subscription billing

Build and test each stage incrementally.

## 27. CHAT HANDOFF PROTOCOL

For a new conversation, attach this file and say:

> “Buddy, continue WWS-EduSuite from this PROJECT_STATE.md. Follow the locked decisions and continue from CURRENT FINANCIAL DEVELOPMENT POSITION.”

The assistant should:
- read the state first
- respect locked decisions
- avoid re-asking settled questions
- inspect actual project files when exact implementation details are required
- update this file at major checkpoints

## 28. LAST UPDATED

**Milestone:** Financial system — pre-Migration 017  
**Next concrete action:** Identify the existing terms schema, then create Migration 017.


# 🔥 LATEST BACKEND CHECKPOINT — SEPTEMBER 17, 2026

## Financial Database Foundation — COMPLETE

The financial database foundation has now been implemented, applied to PostgreSQL, verified, committed, and pushed to GitHub.

### Migrations completed

```text
017_create_terms.sql
018_create_fee_structures.sql
019_create_student_financial_accounts.sql
020_create_payments.sql
```

### PostgreSQL verification

The database `wws_edusuite` now contains **21 tables**, including:

```text
terms
fee_structures
fee_structure_items
student_financial_accounts
payments
```

### Financial relationship

```text
School
  │
  └── Academic Session
        ├── Terms
        ├── Classes
        │     └── Sections
        │
        └── Academic Levels
              │
              └── Fee Structure
                    │
                    └── Fee Structure Items
                          │
                          ↓
                    Student Enrollment
                          │
                          ↓
                 Financial Account
                          │
                          ↓
                       Payments
```

### Migration 017 — Terms

`terms` contains:

* `id`
* `school_id`
* `academic_session_id`
* `name`
* `display_order`
* `start_date`
* `end_date`
* `is_current`
* timestamps

Constraints include:

* unique term name within an academic session
* only one current term per academic session
* positive display order
* valid term dates

Terms are database records. **Do not hardcode term names in the application.**

### Migration 018 — Fee Structures

`fee_structures` is tied to:

* school
* academic session
* term
* academic level

`fee_structure_items` stores individual fee components and amounts.

The total fee is calculated from fee structure items rather than stored as a second independent source of truth.

Fee structures are intended to be historical/versioned. Used financial records must retain the applicable historical amount.

### Migration 019 — Student Financial Accounts

`student_financial_accounts` connects:

```text
Student
Enrollment
Academic Session
Term
Fee Structure
```

and stores:

* `total_due`
* `total_paid`
* `status`

Statuses:

```text
unpaid
partially_paid
paid
```

Outstanding balance is derived as:

```text
total_due - total_paid
```

It is intentionally not stored separately.

A unique constraint prevents duplicate financial accounts for the same:

```text
student + enrollment + term
```

The account should only be created when an applicable fee structure exists. The application must never invent a fee amount when no applicable structure exists.

### Migration 020 — Payments

`payments` records school payment transactions.

It contains:

* student
* financial account
* amount
* payment date
* payment method
* reference
* description
* school ownership
* timestamps

Supported database payment-method values currently defined by the migration:

```text
cash
transfer
pos
cheque
ussd
other
```

WWS-EduSuite records school payments; it does not process school/student fee payments through its own gateway.

The eventual workflow is:

```text
Fee Structure
      ↓
Financial Account
      ↓
Payment
      ↓
Balance Update
      ↓
Receipt
```

Payment and receipt remain separate concepts. A payment is the accounting transaction; a receipt is the document generated from that transaction.

## Important integrity decision

`payments` contains both `student_id` and `financial_account_id`.

The database does not currently enforce that both references belong to the same student/school through a composite foreign key.

This was intentionally left aligned with the existing project schema pattern rather than introducing a new composite-FK architecture.

The Payments service must therefore validate that:

```text
payment.student_id
        ↓
belongs to
        ↓
financial_account.student_id
```

and that both belong to the authenticated school before creating a payment.

Do not silently redesign the schema unless a concrete architectural conflict is identified and discussed first.

---

# Git Checkpoint

Financial migrations were committed as a single milestone and pushed successfully.

Current Git state:

```text
Branch: master
Remote: origin/master
Status: up to date with origin/master
```

The only remaining working-tree change is an unrelated frontend deletion:

```text
../client/AdminLogin.js
```

This deletion is **unstaged and has not been included in the financial backend commit**.

Do not modify or commit that deletion as part of the backend financial work unless explicitly addressed.

---

# 🚀 NEXT BACKEND PHASE

The financial database foundation is complete.

Next phase is the **Financial Backend API**, following the existing backend architecture rather than introducing a new structure.

Recommended implementation sequence:

```text
1. Fee Structures API
        ↓
2. Student Financial Accounts service/API
        ↓
3. Payments API
        ↓
4. Payment/account balance logic
        ↓
5. Receipt generation and authorization
```

Before creating new financial controllers/routes/services, inspect the existing Student, Enrollment, Teacher, Academic Session, Academic Level, Class, and Section backend implementations and mirror their established project structure.

Do not invent a second backend architecture.

## Current development rule

Follow the existing project/schema pattern by default.

If a stronger architectural approach is genuinely needed, explicitly flag the conflict before deviating and explain the tradeoff.

**No hardcoded application business truth.**

Database-backed values such as schools, sessions, terms, academic levels, fee structures, fee items, students, enrollments, and payments must ultimately come from the backend/database.

Temporary frontend `localStorage`/demo truth remains acceptable only until frontend-backend integration. Before integration, audit and replace those demo/localStorage sources with backend/API state.


# 🔥 LATEST BACKEND CHECKPOINT — SEPTEMBER 19, 2026

## Financial System Backend — Migrations 017–023

The financial system backend foundation and School Officials document-authorization foundation have now been implemented, applied to PostgreSQL, tested through the API, and verified successfully.

### Database migrations completed

```text
017_create_terms.sql
018_create_fee_structures.sql
019_create_student_financial_accounts.sql
020_create_payments.sql
021_create_school_officials.sql
022_add_settings_permissions.sql
023_add_admin_settings_permissions.sql





# WWS-EduSuite — Current Project State

## Backend — Financial Module Progress

The WWS-EduSuite backend financial foundation has now progressed through **Migration 025**.

### Completed Database Migrations

* **001–016** — Core school, authentication, academic, student, teacher, class, section, and enrollment foundation
* **017** — Terms
* **018** — Fee Structures and Fee Structure Items
* **019** — Student Financial Accounts
* **020** — Payments
* **021** — School Officials
* **022–023** — Settings and permissions
* **024** — Payment Receipts
* **025** — Expenses and Expense Categories
---

## Financial Architecture

The financial workflow is:

```text
Fee Structure
      ↓
Student Financial Account
      ↓
Payments
      ↓
Balance
      ↓
Payment Receipt
```

### Fee Structures

Fee structures belong to:

* School
* Academic Session
* Term
* Academic Level

Fee structure totals are calculated from their individual fee structure items.

Fee structures are treated as historical financial records. Once a financial account references a fee structure, that fee structure cannot be modified. A new fee structure must be created instead.

No fee amounts or fee components are hardcoded into application logic.

---

## Student Financial Accounts

A student financial account is created for a student's:

* Enrollment
* Academic Session
* Term
* Applicable Fee Structure

The backend derives the academic session and academic level from the student's enrollment/class relationship rather than trusting duplicated client-provided values.

Each financial account maintains:

* Total Due
* Total Paid
* Status

Possible statuses:

```text
unpaid
partially_paid
paid
```

Duplicate financial accounts for the same student, enrollment, and term are prevented.

---

## Payments

Payments are linked to:

* School
* Student
* Student Financial Account

Supported payment methods:

```text
cash
transfer
pos
cheque
ussd
other
```

Payments:

* Must have an amount greater than zero.
* Cannot exceed the outstanding balance.
* Update the student's financial account atomically.
* Recalculate total paid and account status.
* Are school-scoped.
* Use database transactions and row locking to prevent inconsistent balances.

Payment records currently have no delete operation.

---

## Payment Receipts

Migration **024** introduced payment receipts.

Every successful school-fee payment automatically creates a corresponding receipt within the same database transaction.

A receipt contains a historical snapshot of:

### School

* School name
* Email
* Phone
* Address
* Logo

### Student

* Student name
* Admission number
* Gender

### Academic Context

* Academic Session
* Term
* Academic Level
* Class

### Financial Information

* Total Due
* Amount Paid
* Total Paid After Payment
* Outstanding Balance After Payment
* Payment Date
* Payment Method
* Payment Reference
* Payment Description

### Fee Breakdown

Receipt items are copied from the applicable fee structure items at the time of payment.

### Official Authorization

Payment receipts snapshot:

* Principal name
* Principal title
* Principal signature
* Principal stamp
* Accounting Officer name
* Accounting Officer title
* Accounting Officer signature
* Accounting Officer stamp

Digital signatures and stamps are optional.

Physical signature and stamp spaces must remain available on generated documents when digital assets are not provided.

---

## School Officials

School officials are stored separately from system users.

Supported official types:

```text
principal
exam_officer
accounting_officer
```

This separation is intentional because a school official does not necessarily need to be a WWS-EduSuite login user.

Each official stores:

* Name
* Title
* Optional signature
* Optional stamp

Only one official of each supported type can exist per school.

---

## Receipt Numbering

Payment receipts use a PostgreSQL sequence:

```text
payment_receipt_number_seq
```

Receipt numbers are generated by the database.

The sequence is global while receipt-number uniqueness is enforced per school.

Gaps in receipt numbers caused by rolled-back transactions are acceptable PostgreSQL sequence behavior.

---

## Financial Backend Testing Completed

The following tests have been successfully completed:

### Payment Creation

* Successful payment creation
* Financial account balance update
* Account status update
* Automatic receipt creation
* Receipt item creation

### Partial Payment

Verified that a partial payment correctly produces:

```text
total_due
amount_paid
total_paid_after_payment
outstanding_balance
status = partially_paid
```

### Full Payment

Verified that a final payment correctly produces:

```text
total_paid = total_due
outstanding_balance = 0
status = paid
```

### Historical Receipt Snapshot

Verified that an earlier receipt retains the financial state from the time that payment was made.

For example, a receipt created after a ₦20,000 payment continues to show:

```text
Amount Paid: ₦20,000
Outstanding Balance: ₦40,000
```

even after the student's account is later fully paid.

This confirms that receipts are historical documents rather than live views of the current account balance.

### Overpayment Protection

Attempting to pay more than the outstanding balance is rejected.

Example:

```text
Payment amount cannot exceed the outstanding balance.
```

No invalid payment or receipt is created.

### Duplicate Financial Account Protection

Attempting to create another financial account for the same:

```text
student + enrollment + term
```

is rejected.

### Historical Fee Structure Protection

Once a fee structure is referenced by a financial account, modification is rejected.

The system instructs the user to create a new fee structure instead.

### Tenant Isolation

School-scoped financial isolation has been tested successfully.

A user from another school cannot access another school's:

* Student Financial Account
* Payment
* Payment Receipt

The backend returns a not-found response rather than exposing another school's financial data.

---

## Current Backend Status

```text
Authentication                         🟢 Complete
Authorization / Permissions            🟢 Complete
School Registration                    🟢 Complete
Subscriptions                          🟢 Complete
Students                               🟢 Complete
Academic Sessions                      🟢 Complete
Academic Levels                        🟢 Complete
Classes                                🟢 Complete
Sections                               🟢 Complete
Enrollments                            🟢 Complete
Terms                                  🟢 Complete
Fee Structures                         🟢 Complete
Student Financial Accounts             🟢 Complete
Payments                               🟢 Complete
School Officials                       🟢 Complete
Payment Receipts                       🟢 Complete
Financial Module Testing               🟢 Complete
Tenant Isolation Testing               🟢 Complete
```

---

## Important Architecture Rules

The following principles remain locked:

1. **No hardcoded business data.**
2. Financial records must remain historically reliable.
3. All school-owned data must be tenant-scoped.
4. Backend validation is authoritative.
5. Frontend values must not be blindly trusted.
6. Financial operations that modify multiple records must use database transactions.
7. Historical documents must preserve the information that existed when the document was created.
8. School officials are separate from login users.
9. Digital signatures/stamps are optional; physical signing/stamping must remain possible.
10. Existing project architecture should be followed rather than introducing unnecessary service/repository layers or new architectural patterns.

---

# Next Backend Module — Expenses

Migration 025 — Expenses is now complete. The next backend module is Attendance.

The planned expense structure was:

```text
Expense Categories
        │
        └──────────< Expenses
                         │
                         └── Created By → Users
```

### Expense Categories

Expense categories will be configurable per school.

There will be:

* No hardcoded expense categories.
* Category name
* Description
* Active/inactive status
* School ownership
* Created/updated timestamps

Categories should be deactivated rather than casually deleted when historical expenses depend on them.

### Expenses

Each expense will contain:

* School
* Expense Category
* Expense Category Name Snapshot
* Amount
* Expense Date
* Payment Method
* Reference
* Description
* Created By
* Created/Updated timestamps

The category name snapshot ensures historical expenses retain the category name that existed when the expense was recorded.

Supported payment methods will remain consistent with the existing payment model:

```text
cash
transfer
pos
cheque
ussd
other
```

Expenses will be school-scoped and the backend will verify that the selected category and creating user belong to the authenticated user's school.

Expense records are financial records and should not have casual destructive deletion that can silently erase financial history.

---

## Planned Expense Development Sequence

```text
025 — Expense Categories + Expenses database schema
        ↓
Expense Category Controller
        ↓
Expense Category Routes
        ↓
Expense Controller
        ↓
Expense Routes
        ↓
Register routes in server.js
        ↓
Syntax checks
        ↓
Database/API testing
        ↓
Tenant isolation testing
        ↓
Financial integrity testing
        ↓
Git commit
        ↓
Git push
```

The expense module will be developed incrementally and tested before moving to the next financial feature.



## Expenses Module — Completed

Migration 025 adds the school-scoped expense management system:

- `expense_categories`
- `expenses`

### Expense Categories

Expense categories are configurable per school.

Supported operations:

- GET all expense categories
- GET one expense category
- POST create expense category
- PATCH update expense category

Rules:

- Category names are unique per school.
- Categories use `is_active` instead of destructive deletion.
- Inactive categories cannot be used when creating or updating expenses.
- Category records remain available for historical reference.
- All category queries are school-scoped.

### Expenses

Supported operations:

- GET all expenses
- GET one expense
- POST create expense
- PATCH update expense

Expense records contain:

- school
- expense category
- historical expense category name snapshot
- amount
- expense date
- payment method
- reference
- description
- created-by user
- timestamps

Supported payment methods:

- cash
- transfer
- pos
- cheque
- ussd
- other

### Expense Business Rules

- Every expense belongs to the authenticated user's school.
- The selected expense category must belong to the same school.
- The selected expense category must be active.
- The authenticated user must belong to the same school and have an active account.
- Expense amounts must be greater than zero.
- Invalid payment methods are rejected with HTTP 400.
- Expense dates are returned as calendar dates without timezone shifting.
- Expense category names are snapshotted on the expense record so historical records are not silently renamed when a category is renamed.
- Expenses do not have a destructive DELETE endpoint at this stage.

### Expense Testing Completed

- Expense category creation
- Expense category listing
- Expense category lookup
- Duplicate category protection
- Category update
- Category deactivation/reactivation
- Rejection of inactive categories
- Expense creation
- Expense listing
- Expense lookup
- Expense update
- Creator tracking
- Historical category-name snapshot
- PostgreSQL DATE serialization
- Invalid payment-method validation
- School/tenant isolation for expense reads
- School/tenant isolation for expense updates
- Direct PostgreSQL persistence verification

Expense module is currently considered complete for the implemented backend scope.


# 🔥 LATEST BACKEND CHECKPOINT — SEPTEMBER 20, 2026

## Attendance Backend — COMPLETE

The Attendance backend module has now been implemented, applied to PostgreSQL, wired into the Express API, tested through the API, verified successfully, committed, and pushed to GitHub.

### Database Migration

**026 — `026_create_attendance_records.sql`**

The migration creates:

- `attendance_records`

Attendance records are linked to `student_enrollments` so the backend derives the student's academic session, class, and section context through the enrollment relationship rather than duplicating those relationships unnecessarily.

### Attendance Record Structure

Each attendance record contains:

- School
- Enrollment
- Academic Term
- Attendance Date
- Status
- Created By
- Created At
- Updated At

Supported attendance statuses:
present
absent


# 🔥 LATEST BACKEND CHECKPOINT — SEPTEMBER 23, 2026

## Subjects, Streams & Subject Combinations Backend — COMPLETE

The Subjects, Streams, and Subject Combinations backend modules have now been implemented, applied to PostgreSQL, wired into the Express API, syntax-checked, tested through the API, relationship integrity verified, temporary test data cleaned up, and confirmed working with the existing school-scoped architecture.

### Database Migration

**027 — `027_create_subjects_streams_and_combinations.sql`**

The migration creates:

- `subjects`
- `subject_academic_levels`
- `streams`
- `stream_academic_levels`
- `subject_combinations`
- `subject_combination_subjects`

The relationship tables retain `school_id` for school ownership. Cross-school relationship integrity is enforced by the controllers rather than by introducing composite foreign keys into the existing schema.

### Subjects

Subjects are school-scoped and support:

- Name
- Code
- Category
- Core/non-core status
- Academic-level assignments
- Created/updated timestamps

Supported subject categories are defined by the database schema:

```text
Core
Science
Art
Commercial
Humanities
Language
Vocational
Other


# 🔥 LATEST BACKEND CHECKPOINT — SEPTEMBER 25, 2026

## Enrollment Academic Assignment — COMPLETE

Migration **028** and the corresponding Enrollment Controller updates are now implemented, applied to PostgreSQL, tested through the API, committed, and pushed to GitHub.

### Database Migration

**028 — `028_add_academic_assignment_to_enrollments.sql`**

The migration extends `student_enrollments` with:

* `stream_id`
* `subject_combination_id`

Both fields are nullable.

Foreign-key relationships:

```text
student_enrollments.stream_id
        ↓
streams.id

student_enrollments.subject_combination_id
        ↓
subject_combinations.id
```

The fields are intentionally optional because **streams and subject combinations are not required for every academic level**.

### Enrollment Academic Assignment Rules

The backend now supports the following:

* A normal enrollment can exist without a stream or subject combination.
* A stream can be assigned independently.
* A subject combination requires a stream.
* A stream must belong to the authenticated school.
* A stream must be active.
* A stream must be assigned to the academic level of the selected class.
* A subject combination must belong to the authenticated school.
* A subject combination must be active.
* A subject combination must belong to the selected stream and academic level.
* A subject combination must contain at least one subject.
* Every subject in the selected combination must be assigned to the selected academic level.

This preserves flexibility for levels such as Creche, Primary, and Junior Secondary School (JSS), while supporting stream/combination-based structures where they are applicable, such as Senior Secondary School (SS2/SS3).

### Enrollment Controller Updates

`enrollmentController.js` was updated so that:

* Enrollment creation accepts `streamId` and `subjectCombinationId`.
* Enrollment retrieval returns stream and subject-combination information.
* Enrollment retrieval also returns the class academic level.
* Enrollment updates support changing the stream and subject combination.
* Omitting `streamId` or `subjectCombinationId` during an update preserves the existing value.
* Explicitly sending `null` clears the existing stream or subject combination.
* Invalid stream/combination relationships are rejected by the backend.
* Existing school-scoped authorization and validation patterns remain in place.

### API Testing Completed

The following scenarios were successfully tested:

1. Valid stream + subject combination enrollment → **successful**
2. Enrollment retrieval → stream and combination IDs/names returned correctly
3. Subject combination without a stream → **rejected**
4. Stream from the same school but mismatched with the selected subject combination → **rejected**
5. Partial enrollment update without stream/combination fields → existing assignment preserved
6. Explicit `null` stream and combination values → assignments successfully cleared
7. Normal enrollment without stream/combination → remains supported

### Test Data

Temporary test data was created through the actual APIs to verify the relationships, including:

* Science stream
* Arts test stream
* Test Science subject
* Science test subject combination
* Test student

The enrollment relationship was created, retrieved, updated, and cleared successfully.

### Code Verification

The Enrollment Controller passed the Node.js syntax check:

```text
Enrollment controller syntax: CLEAN
```

The Express server also started successfully and connected to PostgreSQL.

### Git Checkpoint

Migration 028 and the Enrollment Controller changes were committed as:

```text
278c1b8 feat: support stream and subject combination enrollment
```

The commit was successfully pushed to:

```text
origin/master
```

Only the intended backend files were included in the commit.

The following unrelated working-tree files remain intentionally untouched and uncommitted:

```text
../client/AdminLogin.js
cookies.txt
login-response-new.json
login-response.json
```

### Current Backend Status

```text
Authentication                         🟢 Complete
Authorization / Permissions            🟢 Complete
School Registration                    🟢 Complete
Subscriptions                          🟢 Complete
Students                               🟢 Complete
Academic Sessions                      🟢 Complete
Academic Levels                        🟢 Complete
Classes                                🟢 Complete
Sections                               🟢 Complete
Enrollments                            🟢 Complete
Terms                                  🟢 Complete
Fee Structures                         🟢 Complete
Student Financial Accounts             🟢 Complete
Payments                               🟢 Complete
School Officials                       🟢 Complete
Payment Receipts                       🟢 Complete
Expenses                               🟢 Complete
Attendance                             🟢 Complete
Subjects                               🟢 Complete
Streams                                🟢 Complete
Subject Combinations                   🟢 Complete
Enrollment Academic Assignment        🟢 Complete
```


## Current Results Backend Position

The Results backend foundation is now implemented and tested incrementally.


### Completed Results foundation

* Migration 029 — assessment and grading settings
* Migration 030 — results and result documents
* Migration 031 — removed hard-coded Continuous Assessment (CA) and examination score limits from the results table
* Migration 032 — added Third-Term session average and session academic-level position snapshots to result documents
* School-level assessment configuration with Continuous Assessment (CA) and examination maxima totaling 100
* School-level grading scales with default A1–F9 configuration during school registration
* Results Create, Read, Update, Delete (CRUD) API with school scoping and permission protection
* Subject assignment validation against the student's academic level
* Result document retrieval includes applicable academic-level subjects, distinguishes optional subject-combination applicability, and identifies subjects with and without entered results
* Stream and subject-combination applicability validation
* Configurable Continuous Assessment (CA) and examination score validation
* Backend total-score calculation
* Backend grade and remark calculation from school grading scales
* Duplicate result protection per enrollment, term, and subject
* Result document creation with historical school, student, academic, and official snapshots
* One result document per student enrollment per term
* Result document retrieval with result rows and subject names
* Result document finalization
* Third-Term finalization calculates and snapshots the session average
* Third-Term finalization calculates and snapshots the session academic-level position
* Session-level academic ranking requires complete applicable results for all three terms
* Session-level academic ranking uses the three-term average and competition ranking
* Class ranking across sections
* Academic-level ranking across classes, sections, streams, and subject combinations where applicable
* Students with incomplete applicable results are excluded from ranking until all applicable results are entered
* Unoffered or combination-excluded subjects are excluded from ranking calculations and do not count as zero
* Finalization protection preventing edits and deletions of associated results
* Finalization protection preventing empty result documents from being finalized
* Finalization protection preventing an already-finalized document from being finalized again
* Finalized result documents preserve historical session ranking snapshots
* First- and Second-Term result documents remain compatible with nullable session snapshot fields
* Focused API and database testing completed for Third-Term session snapshots and finalized-result historical integrity


* Migration 033 — added result document authorization permission and authorization snapshots
* Principal authorization is performed by the Admin application role
* Exam Officer authorization is performed independently by the Exam Officer role
* Both Principal and Exam Officer authorizations are required before result document finalization
* Result documents preserve authorization timestamps and the authenticated users who performed each authorization
* Duplicate Principal or Exam Officer authorization is prevented
* Finalized result documents cannot be authorized
* Finalization responses include the authorization snapshots alongside finalization data
* Result authorization endpoints are school-scoped and protected by the results:authorize permission
* Authorization workflow tested successfully with Admin and Exam Officer users

* Migration 034 — enforced one result document per student enrollment per term at the database level
* Migration 035 — added term result and attendance snapshot fields to result documents
* Result document finalization snapshots the term total score, term average, term grade, and term remark
* Result document finalization snapshots class position and academic-level position


### Results frontend integration and document workflow

* Results UI integrates backend result-document status lookup for loaded student enrollments.
* Document statuses display independently for each student and selected term.
* Authorized users can create result-document drafts through the Results interface.
* Principal and Exam Officer authorization actions are exposed with role-aware controls.
* Principal can perform both authorization steps, including when acting as Exam Officer for a school without a separately configured Exam Officer.
* Both authorizations remain independently recorded by the backend.
* Finalization is available only after both authorization requirements are satisfied.
* Existing individual student `Download Result` PDF workflow remains intact and was browser-tested successfully after the integration.
* Added a separate `Download Finalized Result` PDF workflow using only the backend's finalized document snapshot and subject-result data.
* Finalized PDF includes historical school, student, academic, subject, ranking, attendance, and official authorization snapshot information.
* Finalized PDF download is restricted to documents whose backend status is `finalized`.
* Signature, stamp, and school-logo images are converted for PDF rendering where supported.
* Frontend build completed successfully after the integration.
* Browser verification confirmed Results page loading, document status display, authorization controls, and successful existing PDF download.
* Finalized PDF download remains pending end-to-end browser verification because no finalized document was available during testing.
* No draft creation, authorization, or finalization actions were performed during this browser verification.

### Results requirements still to implement

* End-to-end browser verification of `Download Finalized Result` using an already-finalized result document.
* Continue testing document lifecycle and historical snapshot integrity without disrupting existing score entry, result downloads, or ranking behavior.

The backend must continue to remain authoritative for result calculations, subject applicability, authorization, and finalization.


The Results module should continue incrementally:

schema/migration → controller/API → focused testing → documentation checkpoint → Git commit/push.

Do not mark any remaining Results requirement as complete until it has been implemented and tested successfully.


# 🔥 LATEST BACKEND CHECKPOINT — OCTOBER 6, 2026

## School Registration & Login Flow — COMPLETE

The school registration and authentication entry flow has now been implemented and verified end-to-end.

### School Registration Backend

The `POST /api/auth/register-school` endpoint now creates the initial school and Principal/Admin account together within a single database transaction.

The registration flow:

```text
School Registration Form
        ↓
School record created
        ↓
Principal/Admin user created
        ↓
Admin application role assigned
        ↓
Assessment settings created
        ↓
Default A1–F9 grading scale created
        ↓
Transaction committed
        ↓
User redirected to Login

```text

### School Registration Rules

- School registration creates the School and initial Principal/Admin account together.
- The Principal is represented by the existing Admin application role.
- No separate Principal role is created.
- The Principal/Admin account is the first login account for the school.
- The school slug is generated automatically from the school name.
- The Principal does not manually enter a school slug.
- School email is stored on the school record.
- Principal/Admin email is stored on the user record.
- The school registration transaction creates:
  - School
  - Principal/Admin user
  - Admin role assignment
  - Assessment settings
  - Default A1–F9 grading scale
- Registration rolls back completely if any part of the transaction fails.
- Existing unique database constraints are respected.
- Duplicate school email returns a conflict response.
- Duplicate generated school slug returns a conflict response.
- Duplicate Principal/Admin email within the school returns a conflict response.
- Passwords are hashed using the existing Argon2id password utility.
- Passwords are never stored in plain text.
- No school-specific values are hardcoded.
---

# 26. Current Development Checkpoint — October 30, 2026

This section records development progress and decisions established after the October 6, 2026 checkpoint. It supersedes older status statements wherever they conflict with the current decisions documented here. Earlier checkpoints remain as historical records.

## 26.1 Database Migration Progress

The backend migration sequence now contains migrations 001–049, with no numbering gaps.

The following migrations were added after the October 6 checkpoint:

| Migration | Description |
|---|---|
| 036 | Created school staff and refactored teacher identity |
| 037 | Introduced Principal and School Admin roles |
| 038 | Enforced globally unique user email addresses |
| 039 | Added staff permissions |
| 040 | Created staff invitations |
| 041 | Enforced school consistency for staff invitations |
| 042 | Created platform billing settings |
| 043 | Added subscription payment snapshots |
| 044 | Completed Principal permissions |
| 045 | Added the School Admin staff position |
| 046 | Added password-reset tokens |
| 047 | Added fee-structure permissions |
| 048 | Created the Parents module |
| 049 | Added website information to schools |

These migrations extend the existing school-management, staff, subscription, and financial foundations. Their presence in the migration directory does not, by itself, establish that every associated frontend workflow or production integration is complete.

## 26.2 Current Role and Permission Decisions

The intended school-facing access structure is:

### Principal
- Has full access to all school-facing modules and operations.
- Oversees academic and operational activities.
- Can manage school staff and invite additional staff members.
- Does not receive global Developer Control Panel permissions merely by being a Principal.

Migration 044 grants Principal permissions across the defined school resources, including students, teachers, classes, sections, academic setup, attendance, results, accountant, settings, and staff.

### School Admin
- Access is intended to be limited to Settings, Academic Setup, and subscription plan/management.
- Must not have general access to other school modules such as Students, Teachers, Parents, Attendance, Results, or Accountant.

### Permission reconciliation note

Migration 047 introduced a separate `feeStructures` permission resource and granted its view, create, edit, and delete permissions to both Principal and School Admin.

This must be reconciled with the intended School Admin access boundary. Fee-structure permissions are separate from the `academicSetup` resource and must not be assumed to be equivalent without reviewing the relevant route and frontend access rules.

The final role implementation must be consistent across:
- Database role permissions.
- Backend route and middleware authorization.
- Frontend navigation and protected pages.
- Subscription-management access.

The Principal's full-access requirement remains the governing business decision.

## 26.3 Additional Backend Modules and Infrastructure

The subsequent backend development introduced or extended the following areas:

- School staff management and staff invitation infrastructure.
- Parent management.
- School profile and school website information.
- Financial summary functionality.
- Results document functionality.
- Platform billing settings.
- Subscription payment snapshots.
- Password-reset token infrastructure.
- Fee-structure-specific permissions.

Implementation status for each associated workflow must be assessed against its controller, service, route, frontend integration, and tests before it is described as fully production-ready.

## 26.4 Automatic Student Financial-Account Generation

A shared financial-account creation service has been introduced:

`server/src/services/studentFinancialAccountService.js`

The service is intended to provide a consistent account-generation process for enrolment and manual account creation.

### Required business behaviour

1. When a student is enrolled, the backend checks the school's current academic session and current term.
2. It identifies an active fee structure matching the student's academic level, session, and term.
3. If a matching active fee structure exists and contains fee items, the backend creates the student's financial account.
4. If no matching active fee structure exists, enrolment must still succeed. The absence of a fee structure must not prevent student enrolment.
5. An account must not be duplicated for the same student, enrolment, and term.
6. Existing financial accounts and payment records must be preserved.
7. Activating a fee structure later must not automatically generate accounts for students who were already enrolled.
8. Manual and bulk financial-account generation remain Accountant-controlled workflows.

### Implementation progress

- A shared service handles enrolment details, active fee-structure lookup, fee total calculation, and account creation.
- The service checks for multiple active matching fee structures rather than silently choosing one.
- Duplicate creation is handled using the existing database uniqueness constraint and conflict-safe insertion.
- The existing manual account-creation controller has been refactored to use the shared service.
- The enrolment controller has been integrated with the shared service inside the enrolment transaction.
- Missing current terms or matching fee structures are treated as skipped account generation rather than enrolment failures.
- JavaScript syntax checks passed for the financial-account service, financial-account controller, and enrolment controller during development.

### Outstanding verification

The implementation still requires database-backed integration testing. In particular, verify:
- Enrolment with a matching active fee structure.
- Enrolment without a matching fee structure.
- Enrolment when no current term exists.
- Duplicate account prevention.
- Multiple active matching fee structures.
- Fee structures with no fee items.
- Transaction rollback when account creation fails.
- Preservation of existing payment and financial-account records.
- School tenancy isolation.

No database test data should be mutated without explicit approval.

Bulk generation remains a planned Accountant workflow. Its design should include eligibility preview, already-accounted student detection, selected session and term, duplicate protection, and transaction-safe processing.

## 26.5 Recent Frontend Development

The current working tree includes changes across several school-facing areas:

- Student management.
- Teacher management.
- Parent management.
- Staff permissions and sidebar navigation.
- School fees.
- Accountant and payment workflows.
- Payment receipts.
- Academic Setup.
- Results and PDF generation.
- Attendance.
- Dashboard and dashboard layout.
- Login and school registration.
- School settings and profile-related functionality.

These files are part of the current development review. Their presence as modified or newly created files does not automatically mean each feature is complete or fully tested.

The frontend and backend must be reviewed together where a workflow depends on both.

## 26.6 Git and Release Checkpoint

At the time of the October 30 review:

- Local branch: `master`.
- Remote tracking branch: `origin/master`.
- Local `master` was four commits ahead of `origin/master`.
- The four existing local commits awaiting push were:

  - `ffa13bb` — modified landing page footer
  - `27c0ac6` — modified landing page styles
  - `0e12154` — modified landing page and styles
  - `6bc4885` — updated platform developer login form

- Additional tracked modifications and untracked files were present in the working tree.
- No files were staged at the time of the recorded status check.
- Backup files, temporary files, and the modified `server/node_modules/.package-lock.json` require separate review and must not be included in a release commit without justification.
- The untracked `code` file was observed as an empty temporary file during the review.
- No new commit or push was made during this checkpoint.

### Release preparation requirements

Before committing and pushing:

1. Review all tracked modifications.
2. Review all new backend and frontend files.
3. Confirm all intended migrations are included.
4. Exclude temporary backups, generated files, and unrelated local artifacts.
5. Check that dependencies and lockfiles are consistent.
6. Run relevant syntax checks and project tests.
7. Run `git diff --check`.
8. Review the final staged diff.
9. Obtain explicit approval before committing and pushing.

## 26.7 Immediate Development Priorities

The next work should proceed in this order:

1. Complete the `PROJECT_STATE.md` update and reconcile any remaining documentation contradictions.
2. Review the current uncommitted implementation and identify the necessary files for the next commit.
3. Verify Principal and School Admin authorization consistently across the backend and frontend.
4. Complete database-backed testing of automatic financial-account generation.
5. Review the new Parents, School Fees, Financial Summary, School Profile, Staff, and Results Document workflows for integration completeness.
6. Run relevant project checks and prepare a clean, reviewed Git staging set.
7. Commit and push only after explicit approval.

This checkpoint is the current development handoff. Update it as work progresses rather than allowing historical checkpoints to be mistaken for the current project state.

# 27. Student Progression Backend Checkpoint — November 11, 2026

This checkpoint records the implementation of the student progression backend foundation. It extends the existing academic-session, academic-level, class, section, enrollment, and financial-account architecture.

The progression workflow is designed to preserve historical enrollments and financial records rather than modifying existing enrollment records to represent a student's next academic session.

## 27.1 Database Migration 060

Migration:

`server/src/db/migrations/060_create_student_progression.sql`

Migration 060 was successfully applied to the `wws_edusuite` PostgreSQL database.

It introduces the following permission records:

- `studentProgression:view`
- `studentProgression:create`
- `studentProgression:edit`

It grants these permissions to:

- Principal
- School Admin
- Exam Officer

No progression delete permission is introduced. Teacher and Accountant are not granted progression processing permissions by this migration.

### Database integrity changes

Migration 060 adds:

- A unique `(school_id, id)` reference on `academic_sessions`.
- A composite school-scoped enrollment reference covering `(school_id, id, student_id, academic_session_id)`.
- Composite foreign keys connecting progression-related enrollment references to the correct school, student, and academic session.

### `student_progression_batches`

Stores each completed progression operation, including:

- School.
- Source academic session.
- Destination academic session.
- Processing status.
- Total students processed.
- Counts for promoted, repeated, graduated, transferred, and withdrawn students.
- User who processed the batch.
- Processing timestamp.

### `student_progression_records`

Stores individual student outcomes within a progression batch, including:

- Batch reference.
- Student reference.
- Source enrollment.
- Optional destination enrollment.
- Source and destination academic sessions.
- Progression outcome.
- Creation timestamp.

Database uniqueness constraints prevent duplicate student records within a batch and prevent a source enrollment or destination enrollment from being reused in conflicting progression records.

Indexes support school-scoped history retrieval and student progression history lookups.

The progression tables preserve historical records. No application-level delete endpoint is provided.

## 27.2 Progression Outcomes and Business Rules

The supported outcomes are:

| Outcome | Previous enrollment | New enrollment | Student status |
|---|---|---|---|
| Promote | completed | Next academic level | active |
| Repeat | completed | Same academic level | active |
| Graduate | completed | None | graduated |
| Transfer | transferred | None | transferred |
| Withdraw | withdrawn | None | inactive |

Graduation is an explicit decision. Reaching the highest academic level does not automatically graduate a student.

### Academic-level sequence

- `academic_levels.display_order` is authoritative.
- Lower display order represents a lower academic level.
- Academic-level names are school-configurable.
- No Nursery, Primary, JSS, or SSS naming assumptions are hardcoded into progression logic.
- Progression validates that the configured sequence is consecutive and unambiguous.
- Duplicate positions or missing sequence numbers prevent progression processing until the school corrects its configuration.

Existing academic-level configurations must not be automatically rewritten or reordered by progression operations.

### Destination placement

Promoted and repeating students require a valid destination class and section belonging to the selected destination academic session and academic level.

Where applicable:

- Streams must be active and mapped to the destination academic level.
- Subject combinations must be active and match the destination level and stream.
- Subject assignments must be valid for the destination academic level.
- A subject combination requires a stream.
- Stream and subject-combination assignments remain optional when no combination is being assigned.

The workflow uses the school's configured academic levels, streams, classes, sections, and subject combinations rather than hardcoded school structures.

## 27.3 Backend Implementation

New service:

`server/src/services/studentProgressionService.js`

New controller:

`server/src/controllers/studentProgressionController.js`

New routes:

`server/src/routes/studentProgressionRoutes.js`

The routes are mounted in:

`server/src/server.js`

API endpoints:

| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/student-progressions/prepare` | `studentProgression:view` |
| POST | `/api/student-progressions/preview` | `studentProgression:create` |
| POST | `/api/student-progressions/process` | `studentProgression:edit` |
| GET | `/api/student-progressions/history` | `studentProgression:view` |

### Workflow

1. Prepare retrieves eligible students from the selected source session and provides available destination sessions and placement options.
2. Preview validates the proposed student outcomes and destination placements without permanently changing student or enrollment records.
3. Process validates the proposal again, locks relevant student and enrollment rows, and performs the complete batch inside a database transaction.
4. History retrieves previously processed batches and their individual student records.

### Transactional processing

Progression processing performs the following operations within the same transaction:

- Creates the progression batch.
- Updates the previous enrollment status.
- Updates the student's status where required.
- Creates a new enrollment for promotion and repetition outcomes.
- Calls the existing student financial-account service for eligible destination enrollments.
- Creates individual progression history records.
- Records the corresponding activity.

If any operation fails, the transaction is rolled back.

The implementation uses the existing financial-account service rather than introducing a separate progression-specific financial-account creation mechanism.

Existing enrollments, financial accounts, and payment history must remain preserved.

### History and auditability

History retrieval:

- Is restricted to the authenticated school.
- Paginates at the progression-batch level.
- Returns all records belonging to each batch on the requested page.
- Includes source and destination session information.
- Includes student identity, outcome, and source/destination placement.
- Returns pagination metadata.
- Supports terminal outcomes without destination enrollments.

Progression history is not exposed through a delete operation.

## 27.4 Verification Completed

The following checks have been completed:

- Migration 060 successfully applied.
- Migration numbering through 060 verified.
- New permissions and role assignments inspected.
- Composite foreign keys, uniqueness constraints, and indexes inspected.
- Cross-school enrollment integrity checked before migration.
- Progression service reviewed across its preparation, validation, preview, processing, and history workflows.
- Controller and route authorization reviewed.
- Server route mounting verified.
- JavaScript syntax checks passed for:
  - `studentProgressionService.js`
  - `studentProgressionController.js`
  - `studentProgressionRoutes.js`
  - `server.js`
- History pagination and batch grouping reviewed.

The backend package currently exposes `start` and `dev` scripts but no automated test script.

Authenticated API integration testing has not yet been completed. No real student progression batch has been processed during this implementation review.

The backend foundation should therefore be treated as implemented and syntax-validated, not yet fully integration-tested or production-certified.

## 27.5 Outstanding Progression Work

The following work remains:

1. Complete safe API integration checks without processing real student records.
2. Implement the student progression frontend, including preparation, review, preview, confirmation, and history.
3. Implement a safe academic-level reordering workflow.

### Academic-level reordering requirement

Schools need a safe way to correct academic-level ordering when their configured `display_order` values contain duplicates or gaps.

Any reordering implementation must:

- Preserve existing academic-level records and identifiers.
- Preserve existing classes and their academic-level relationships.
- Preserve student enrollments and progression history.
- Avoid silently inferring the intended order from academic-level names.
- Update ordering safely without introducing temporary uniqueness conflicts.
- Validate the resulting sequence before allowing progression.

Until that functionality is implemented, invalid academic-level sequences must continue to block progression processing.

## 27.6 Next Development Priorities

The two strategic development goals remain:

1. Session- and term-based financial management.
2. Student progression between academic sessions.

The next work should proceed in this order:

1. Finish the safe backend progression verification.
2. Complete the Accountant frontend's academic-session and term reporting selectors and selected-period financial summaries. Selecting a reporting period must not change the school's current session or term.
3. Implement the safe academic-level reordering workflow.
4. Build the student progression frontend around the completed backend APIs.
5. Test the complete progression workflow using controlled test data.
6. Re-run relevant project checks and review the final working-tree changes.

All future changes must preserve existing working Students, Accountant, Results, enrollment, and financial-account workflows.

No commit or push is authorized by this checkpoint.

# 28. DOCUMENT AUTHORIZATION IMAGE UPLOAD FIX

## 28.1 Problem

Saving school document authorization settings failed when signature and stamp images were included in the request. The backend returned `PayloadTooLargeError: request entity too large`.

The affected images were AVIF files submitted as Base64 data URLs through the school-officials API.

## 28.2 Root Cause

The global Express JSON body parser used its default request-size limit, which was insufficient for the combined Base64-encoded image payloads.

## 28.3 Fix Applied

Updated `server/src/server.js` from:

`app.use(express.json());`

to:

`app.use(express.json({ limit: "10mb" }));`

The existing middleware order, routes, controllers, and database implementation were preserved.

## 28.4 Verification

- Backend restarted successfully after the change.
- School document authorization settings saved successfully with AVIF signature and stamp images.
- Settings were refreshed and persistence was confirmed.
- No database migration or controller changes were required.

# 29. LAST UPDATED


November 19, 2026 — Document authorization image upload limit increased to 10 MB; AVIF signature and stamp save and persistence verified.

---

# 30. AUTHORITATIVE CURRENT PROJECT STATE — NOVEMBER 29, 2026



This section is the current project handoff and supersedes older development priorities, next-action instructions, and status statements wherever they conflict with the information below. Earlier sections remain as historical development records.

## 30.1 Current Git and Release Checkpoint



Latest commit: `c994dd8 Build platform control panel and notification services`.



- Branch: `master`.

- Remote: `origin/master`.

- The latest application-code checkpoint is synchronized with the remote.

- No application-code changes are pending.

- Existing local backups, generated metadata, and untracked artifacts remain untouched.

- Do not stage, delete, or modify those artifacts during routine work.

- Do not commit or push without explicit approval.



## 30.2 Database Migration Checkpoint



The migration history currently reaches migration 078. Migrations added since the earlier documented checkpoint:



- 061: Expense academic-period support.

- 062–066: Student promotion criteria, permissions, validation, version editing, and academic-level subject-combination requirements.

- 067: School motto and result-document profile snapshots.

- 068: Result authorization permission.

- 069: Finalized result section and ranking totals.

- 070: Academic Analytics permission.

- 071: Subjects-offered totals on result documents.

- 072–073: Platform administrator foundation and Platform Owner role.

- 074: Platform school visibility and test-tenant flags.

- 075: Platform subscription action audit.

- 076: Notification outbox.

- 077: Configurable trial and grace-period extension days.

- 078: Platform development items.



Migrations are applied manually. Do not apply migrations or modify database state without explicit approval.

## 30.3 School Subscription and Access



Current subscription pricing and policy:



- ₦1,200 per active/enrolled student per year.

- ₦60,000 minimum annual subscription.

- 30-day trial.

- 7-day grace period.

- No setup fee.

- Paystack handles platform subscriptions separately from school fee payments.



Subscription access states are `active`, `grace`, and `restricted`. Restricted access is enforced through `requireSubscriptionAccess`, returning `403 SUBSCRIPTION_RESTRICTED`.



Subscription management, Settings, profile, and support remain accessible when academic access is restricted. Subscription access is included in the authenticated-user response and maintained by the frontend authentication context. Principal bypass behavior remains in place.

## 30.4 Academic Analytics, Progression, and Results



- Academic Analytics is integrated with backend data and protected by its dedicated permission.

- Migration 070 introduced the Academic Analytics permission; migration 071 added subjects-offered totals to result documents.

- The dashboard route is `/dashboard/academic-analytics`.

- Student progression includes destination class and section names.

- Promotion criteria support configuration, permissions, validation, and controlled editing of unsealed versions.

- Subject-combination requirements are supported at the academic-level configuration stage.

- Student promotion is not automatic. Graduation is not automatic.

- Progression must preserve historical enrollment and financial records.

- Results supports backend result-document status lookup and draft creation for authorized users.

- Result authorization and finalized-document snapshot workflows are part of the backend.

- Finalized PDF browser end-to-end verification should not be considered complete unless separately tested.



Preserve existing academic, assessment, progression, and financial workflows when making further changes.

## 30.5 Platform Control Panel



- Platform administration uses a separate `platform_admins` identity and authentication system.

- Platform sessions use the `wws_platform_session` cookie with an eight-hour lifetime, HttpOnly, and strict same-site settings.

- The `platform_owner` role has platform permissions, and forced password changes are enforced through `must_change_password`.

- Platform routes and modules cover Dashboard, Schools, Activity, Subscriptions, Users, System Health, and Development.

- School visibility and test-tenant flags support platform-level school management.

- Subscription actions include Extend Trial, Extend Grace Period, Activate, and Suspend.

- Platform subscription actions are recorded in the subscription action audit trail.

- Developer-facing pages use backend-driven data rather than hardcoded demonstration values.

- The Platform Control Panel sidebar is responsive: on smaller screens it uses a drawer with a hamburger control and backdrop, supports Escape to close, locks background scrolling while open, and closes after navigation.

- The responsive sidebar work was verified in the browser. This checkpoint applies to the Platform Control Panel, not automatically to the school dashboard sidebar.



Keep platform authentication and authorization isolated from school-user authentication and authorization.

## 30.6 Transactional Email and Notification Infrastructure



- Transactional email uses Resend and the configured `RESEND_API_KEY` and `RESEND_FROM_EMAIL` environment variables.

- The sender display name is `WeMoren Web Services | WWS-EduSuite`. WeMoren Web Services is the company; WWS-EduSuite is the product.

- Shared email branding and notification rendering are separated into reusable services.

- The notification outbox uses migration 076 and supports `school_welcome`, `trial_extended`, `grace_period_extended`, `subscription_activated`, and `payment_confirmed` events.

- The notification worker processes queued outbox events, keeping email delivery separate from the main request lifecycle.

- Trial and grace-period extension notifications are supported by the transactional notification infrastructure.



### Future Marketing Email Architecture — Not Yet Implemented



The following are agreed architecture decisions for future marketing campaign functionality, not claims about currently implemented features:



- Campaign creation and sending access: both the Platform Owner and a dedicated Marketing Admin.

- Campaign approval: optional approval, supporting both approval and direct-send paths.

- Marketing campaigns must remain separate from transactional and authentication emails while sharing the Resend provider.

- Campaigns may target addresses that are not registered school accounts.

- The design must include consent records, unsubscribe and suppression management, bounce and complaint webhooks, address validation, rate and duplicate prevention, and audit history.



Do not treat marketing campaigns as implemented until the dedicated functionality is built and verified.

## 30.7 Application Architecture and Environment



- Frontend: React with Vite, located in `client/`.

- Styling: plain CSS; preserve the existing component and styling conventions.

- Backend: Express 5 ES modules, located in `server/`.

- Database: PostgreSQL, database name `wws_edusuite`.

- Local API base URL: `http://localhost:5000/api`.

- Local frontend origin: `http://localhost:5173`.

- Database configuration is loaded from the server environment through `server/src/config/db.js`.

- Database environment variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.

- CORS currently allows the local frontend origin. Update the allowed origin for the production deployment.

- Database migrations are managed manually; no automated migration runner has been established.



### Development and Change Rules



- Treat backend data and authorization as the source of truth.

- Preserve existing working workflows and make isolated, backward-compatible changes wherever possible.

- Do not invent database tables, columns, permissions, or API response fields.

- Inspect the relevant implementation before changing it; avoid unnecessary broad refactors.

- Do not apply migrations, mutate database records, or perform destructive cleanup without explicit approval.

- Do not stage, commit, or push changes without explicit approval.

- Keep local backups and generated artifacts untouched unless their cleanup is specifically requested.

- Keep the existing backend terminal running during frontend or code-only work; do not start duplicate servers or workers unnecessarily.

## 30.8 Verification Status and Outstanding Work



### Verified Checkpoints



- Latest application-code checkpoint `c994dd8` is synchronized with `origin/master`.

- The frontend production build passed after the Platform Control Panel responsive sidebar changes.

- The Platform Control Panel mobile navigation behavior was tested in the browser.

- The platform subscription and notification infrastructure is represented in the current migration and service history.



Do not claim that every backend integration, security scenario, or finalized-result PDF browser workflow has passed end-to-end testing unless that verification has actually been performed.



### Security and Product Follow-ups



- Review and enforce school suspension status in school authentication middleware if this has not already been resolved.

- Continue security review of authentication, authorization, tenant isolation, SQL queries, uploads, CSRF, XSS, session handling, and dependency vulnerabilities.

- Review platform suspension enforcement and ensure privileged actions remain permission-checked and audited.

- Continue testing subscription restriction boundaries without disrupting subscription management or other intentionally accessible areas.

- Complete and verify outstanding result-document PDF workflows.

- Implement platform administrator recovery and invitation workflows when prioritized.

- Implement the separately specified marketing campaign architecture only after the initial transactional email services are complete and stable.



## 30.9 Next-Session Handoff



1. Start by checking `git status -sb` and confirming the current branch and remote synchronization.

2. Read this authoritative section before relying on older historical next-action instructions.

3. Confirm the current implementation state before selecting the next task; do not assume an outstanding item remains unresolved without checking.

4. Continue with one focused change at a time, using exact file paths and targeted edits.

5. Run appropriate syntax checks, frontend builds, and relevant verification after changes.

6. Leave staging, commits, pushes, and database mutations for explicit user approval.



## 31. LAST UPDATED



November 29, 2026 — Added the authoritative project checkpoint covering migrations through 078, subscription access, academic workflows, Platform Control Panel, transactional notifications, future marketing architecture decisions, environment configuration, verification, security follow-ups, and development handoff.
