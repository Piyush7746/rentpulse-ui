# 🏢 RentPulse — Comprehensive System & Feature Documentation

> **RentPulse** is an enterprise-grade Property and Asset Management platform tailored for single-family rentals, multi-family apartment complexes, and commercial portfolios. It integrates end-to-end lease lifecycle management, digital e-signatures, automated online payments via Stripe, maintenance work order pipelines, tenant screening & rental history verification, document compliance monitoring, package logging, financial reporting, and a dedicated self-service Tenant Portal.

---

## 📑 Table of Contents

1. [System Architecture & Roles](#-system-architecture--roles)
2. [Application Sitemap & Routes](#-application-sitemap--routes)
3. [Global Layout & Shell Controls](#-global-layout--shell-controls)
4. [Tab-by-Tab Landlord Dashboard Guide](#-tab-by-tab-landlord-dashboard-guide)
   - [1. Dashboard Overview](#1-dashboard-overview)
   - [2. Properties Management & Multi-Unit Explorer](#2-properties-management--multi-unit-explorer)
     - [Single Property Creation & Editing](#single-property-creation--editing)
     - [Multi-Unit Apartment Setup Wizard](#multi-unit-apartment-setup-wizard)
     - [Properties Table Controls](#properties-table-controls)
     - [Multi-Unit Property Explorer (Sub-Tabs)](#multi-unit-property-explorer-sub-tabs)
   - [3. Tenants Management](#3-tenants-management)
   - [4. Leases & E-Signature Workflow](#4-leases--e-signature-workflow)
   - [5. Interactive Calendar](#5-interactive-calendar)
   - [6. Payments & Stripe Transactions](#6-payments--stripe-transactions)
   - [7. Rental History & Background Verification](#7-rental-history--background-verification)
   - [8. Maintenance & Work Order Management](#8-maintenance--work-order-management)
   - [9. Document Compliance Center](#9-document-compliance-center)
   - [10. Rental Applications Pipeline](#10-rental-applications-pipeline)
   - [11. Financial Reports & Analytics](#11-financial-reports--analytics)
   - [12. Expense Tracking & Receipt Vault](#12-expense-tracking--receipt-vault)
   - [13. Reminders, Chores & Automated Notices](#13-reminders-chores--automated-notices)
   - [14. Announcements & Tenant Broadcasts](#14-announcements--tenant-broadcasts)
   - [15. Tax Estimator & Deductions Analyzer](#15-tax-estimator--deductions-analyzer)
   - [16. History & Activity Audit Log](#16-history--activity-audit-log)
   - [17. Tenant Portal Management (Landlord View)](#17-tenant-portal-management-landlord-view)
   - [18. Settings, Organization & Billing](#18-settings-organization--billing)
5. [Tenant Portal Guide (Tenant View)](#-tenant-portal-guide-tenant-view)
6. [Platform Admin Portal](#-platform-admin-portal)
7. [Public Portals & External Flows](#-public-portals--external-flows)
8. [Installation & Development Setup](#-installation--development-setup)

---

## 🏛️ System Architecture & Roles

RentPulse supports a multi-tier role-based access model:

| Role | Access Level | Primary Interface | Description |
| :--- | :--- | :--- | :--- |
| **Landlord / Manager** | High | `/dashboard` | Manages properties, leases, finances, maintenance, applicants, compliance, and sends notices. |
| **Tenant** | Restricted | `/tenant-portal` | Pays rent online, requests maintenance, uploads compliance files, and reads notices. |
| **Platform Administrator** | Root | `/admin` | System health, organization accounts, subscription limits, global user audits. |
| **Prospective Applicant** | Public | `/apply` | Submits rental application, personal details, employment, references, and photo ID. |
| **External Signer / Reference** | Token-Auth | `/lease/:id/review`, `/rental-history/*` | Performs digital signature on lease or fills out previous tenant evaluation reference. |

---

## 🗺️ Application Sitemap & Routes

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | Landing Page | Marketing landing page introducing platform capabilities and pricing. |
| `/properties` | Public Properties | Publicly listed vacancies available for prospective tenants to explore. |
| `/apply` | Public Application | Public tenant rental application form with referrer tracking (`?ref=:landlordId`). |
| `/about`, `/contact` | Company Pages | About company background and contact enquiry submission forms. |
| `/terms`, `/privacy` | Legal Documentation | Standard terms of service and privacy compliance terms. |
| `/auth` | Authentication | Combined Sign In, Sign Up, and Password Recovery interface. |
| `/dashboard` | Landlord Dashboard | Unified landlord workspace housing all 18 feature tabs. |
| `/tenant-portal` | Tenant Portal | Dedicated tenant hub for payments, lease documents, and maintenance requests. |
| `/tenant/payment-success` | Payment Confirmation | Stripe redirect page on successful checkout. |
| `/tenant/payment-cancel` | Payment Cancelled | Stripe redirect page on abandoned or cancelled checkout. |
| `/lease/:leaseId/review` | Public Lease Signing | Secure tokenized page for landlords and tenants to review and e-sign leases. |
| `/rental-history/consent/:token` | Tenant Consent | Prospective tenant grants legal authorization for background rental check. |
| `/rental-history/submit/:token` | Landlord Reference Form | Previous landlord submits rating, payment history, and tenancy review. |
| `/admin` | Admin Dashboard | Platform administration and metrics console. |

---

## 🧭 Global Layout & Shell Controls

### Desktop & Mobile Sidebar
- **Logo & Home Link**: Click the logo or **RentPulse** badge to immediately return to the **Dashboard Overview** tab.
- **Organization Switcher**: Dropdown allowing property managers with multiple business entities or investment portfolios to instantly switch between active organizations.
- **Notification Dropdown Bell**: Shows real-time system alerts (e.g. overdue payments, unsigned leases, maintenance ticket updates).
- **Navigation Tabs**: 18 organized navigation buttons. Feature-locked icons (`Lock`) indicate items requiring higher tier subscription plans (when on Free tier).
- **Plan Badge & Upgrade Trigger**: Displays current plan (Free, Starter, Pro, Enterprise). Clicking opens the **Pricing Modal** to upgrade features and limits.
- **Admin Portal Button**: Displayed exclusively for verified platform administrators to jump to `/admin`.
- **Sign Out Button**: Securely flushes active authentication tokens and redirects to the landing page.

---

## 🖥️ Tab-by-Tab Landlord Dashboard Guide

---

### 1. Dashboard Overview
**Route:** `/dashboard` (Active Tab: `dashboard`)  
**When to Use:** At the start of each work session to monitor portfolio health, urgent alerts, and pending action items.

#### 📊 KPI Summary Cards
- **Total Properties**: Total number of properties currently registered.
- **Active Tenants**: Total number of tenants with active tenancy status.
- **Total Revenue**: Cumulative sum of all successfully collected payments (`status: paid`).
- **Monthly Rent**: Expected monthly recurring rental income across all active, signed leases.
- **Pending Payments**: Count of payments awaiting tenant clearance or recording.
- **Open Maintenance**: Total count of active maintenance tickets requiring contractor attention or resolution.
- **Occupancy Rate**: Real-time percentage of units occupied by active leases vs total unit capacity.
- **Expiring Leases (30 Days)**: Alert metric highlighting leases expiring within the next calendar month.

#### 🔘 Actions & Buttons
- **`Add Property` Button**: Triggers property creation modal.
- **`View All Properties`**: Quick jump shortcut to the Properties tab.
- **Property Quick Cards**: Shows recent properties with one-click **Edit** and **Delete** actions.

---

### 2. Properties Management & Multi-Unit Explorer
**Route:** `/dashboard` (Active Tab: `properties`)  
**When to Use:** Adding new rental properties, modifying addresses, managing rental listing visibility, adjusting availability, or launching the multi-unit complex explorer.

#### 🔘 Header Toolbar & Controls
- **`Refresh` (`RefreshCw` icon)**: Re-fetches property data from Supabase backend.
- **`+ Add Property`**: Checks subscription limits. When allowed, opens the **Property Type Chooser**.
- **`Search properties...` Input**: Real-time filtering by property title, street address, city, or postal code.

#### 🔀 Property Type Chooser Modal
Triggered upon clicking **Add Property**:
- **Single Property Card**: Select for detached single-family homes, single condos, duplexes, or townhouses managed as individual units. Opens the **Property Form**.
- **Multi-Unit Complex Card**: Select for apartment buildings, multi-floor towers, or large complexes with dozens or hundreds of units. Launches the **Apartment Setup Wizard**.

#### 📝 Single Property Form
- **Property Title**: Display name (e.g., *74 Topsail Road - Upper Suite*).
- **Property Type**: Single Family, Apartment, Townhouse, Condo, Commercial, etc.
- **Address Details**: Street, Unit/Suite #, City, Province, Postal Code.
- **Specifications**: Bedrooms, Bathrooms, Total Square Footage.
- **Financial Details**: Monthly Rent, Security Deposit requirement.
- **Amenities**: Parking spaces, Storage units, Heating type, Air Conditioning, Laundry, Pet Policy.
- **Media Upload**: Property images uploaded directly to storage for public marketing.
- **`Save Property` Button**: Commits the record.
- **`Cancel` Button**: Aborts changes.

#### 🧙 Multi-Unit Apartment Setup Wizard
A 4-step wizard designed for large apartment buildings:
1. **Step 1 - Complex Details**: Complex name, street address, property management contact, number of buildings, total floor count.
2. **Step 2 - Unit Generation Engine**: Auto-generate unit numbering patterns (e.g., Floors 1–5, 10 units per floor, Unit prefix `101`, `102`... or custom ranges). Custom unit configuration for bedrooms, bathrooms, rent, square footage, and unit status.
3. **Step 3 - Facilities & Amenities**: Configure on-site parking stalls (assigned/visitor/EV chargers), storage lockers, fitness centers, package rooms, and common areas.
4. **Step 4 - Review & Deploy**: Validates and creates complex structure, buildings, floors, and individual unit records in a single batch.

#### 📋 Properties Table & Row Operations
- **Row Checkbox**: Select individual or multiple properties for bulk actions.
- **Bulk Action Toolbar** (appears when 1+ rows selected):
  - **`Visibility` Dropdown**:
    - **`Make Public`**: Displays property on the public `/properties` vacancy portal.
    - **`Make Private`**: Unpublishes property from public marketing.
  - **`Availability` Dropdown**:
    - **`Mark Available`**: Sets status to ready for immediate occupancy.
    - **`Mark Unavailable`**: Removes availability indicator.
  - **`Delete` Button**: Opens bulk delete confirmation modal.
- **`View Units` / `Manage Complex` Button**: Displayed on multi-unit properties. Opens the **Multi-Unit Property Explorer**.
- **`Edit` (`Edit` icon)**: Opens Property Form pre-populated with existing data.
- **`Delete` (`Trash2` icon)**: Prompts confirmation modal before deleting property.

---

#### 🏢 Multi-Unit Property Explorer (Sub-Tabs)
When clicking **View Units** on an apartment complex, a full-screen management suite opens with the following sub-tabs:

1. **Stacking Grid Tab (`UnitStackingGrid`)**:
   - Visual architectural diagram showing every building and floor layout.
   - Color-coded unit cards based on status:
     - 🟢 **Occupied**: Currently tenanted.
     - 🔵 **Vacant**: Ready for lease.
     - 🟡 **Notice Given**: Tenant move-out scheduled.
     - 🔴 **Maintenance**: Work order in progress.
     - 🟣 **Renovation**: Turnover in progress.
     - ⚪ **Inactive / Reserved**: Unavailable for leasing.
   - Clicking any unit card opens the **Unit Detail Modal** (view lease, tenant info, work orders, rent ledger, or initiate lease).
2. **List View Tab**:
   - Tabular view of all units with sorting by Unit #, Floor, Beds/Baths, Rent, and Current Tenant.
3. **Leasing Tab (`LeasingView`)**:
   - **Dashboard**: Pipeline KPIs (Vacancies, Conversion rate, Active prospects).
   - **Vacancies**: Quick action buttons to schedule showings or draft leases.
   - **Prospects Directory**: CRM pipeline to track prospect status (*Inquiry → Scheduled → Toured → Applied → Approved → Leased → Lost*).
   - **Showings Calendar**: Schedule and manage prospective tenant showings.
4. **Facilities Tab (`FacilitiesView`)**:
   - **Parking & EV**: Manage numbered parking stalls, EV charging stalls, assigned tenants, and visitor permits.
   - **Storage Lockers**: Track numbered storage lockers, sizes, monthly locker fees, and unit assignments.
   - **Amenities & Guest Suites**: Booking calendar for party rooms, guest suites, BBQ terraces, and gym access.
   - **Central Assignments**: Master matrix showing which unit holds which parking stalls and storage lockers.
5. **Listings Tab (`ListingsView`)**:
   - Create marketing listings per unit or floor plan.
   - Controls: **`Publish`**, **`Pause`**, **`Archive`**.
   - Sets headline, marketing copy, rent, deposit, and photo gallery.
6. **Maintenance Tab (`WorkOrderDashboard`)**:
   - **Kanban Board**: Drag-and-drop work order cards across columns: *Submitted → Assigned → In Progress → On Hold → Completed*.
   - **Technicians**: Staff technician directory, skills, and assigned tasks.
   - **Vendors**: External plumbers, electricians, HVAC contractors, and insurance verification.
   - **Preventive Maintenance**: Recurring schedules for HVAC filters, fire alarms, roof checks, and winterization.
7. **Packages Tab (`PackagesView`)**:
   - **`Receive Package` Button**: Log carrier (Amazon, UPS, FedEx, Canada Post, Purolator, DHL), tracking code, tenant name, unit number, and parcel shelf/locker. Sends instant email notification to tenant.
   - **`Pickup Modal`**: Verify tenant ID/PIN, record signature, and mark package as picked up.
   - **`Return to Sender`**: Log uncollected parcels returned to carrier.
   - **`Package Locations Modal`**: Manage parcel room shelves, lockers, and overflow storage.
8. **Inspections Tab (`InspectionsView`)**:
   - Track inspections (*Move-In, Move-Out, Routine, Annual Safety, Final Turnover*).
   - **`Turnover Dashboard`**: Pipeline tracking unit readiness (*Vacant → Punch List → Paint/Flooring → Deep Clean → Final Walkthrough → Ready*).
   - **`Bulk Schedule` Modal**: Schedule inspections across multiple units in one click.
   - **`Template Manager` Modal**: Customize checklists for rooms and appliances.
9. **Financials Tab (`FinancialsDashboard`)**:
   - **Overview**: Scheduled rent vs collected rent, delinquencies, collection rates.
   - **Rent Roll**: Comprehensive tabular report of all units, contract rent, market rent, tenant name, deposit, and balance. Exportable to CSV.
   - **Delinquency Aging**: Aging report breakdown (30, 60, 90+ days overdue) with late fee application.
10. **Compliance Tab (`PropertyComplianceTab`)**:
    - Building and floor compliance checklist (tenant insurance policies, safety declarations, pet licenses).

---

### 3. Tenants Management
**Route:** `/dashboard` (Active Tab: `tenants`)  
**When to Use:** Adding new tenants, updating contact information, linking tenants to leases, tracking lease status, or launching document compliance reviews.

#### 🔘 Controls & Buttons
- **`+ Add Tenant` Button**: Opens the **Tenant Form**.
- **Search Bar**: Filters tenants by name, email, or telephone number.
- **Bulk Action Toolbar**: Select multiple tenants for bulk deletion.
- **`Edit` (`Edit` icon)**: Opens Tenant Form to edit personal info, emergency contacts, or employment details.
- **`Delete` (`Trash2` icon)**: Removes tenant (verifies that no active lease is attached).
- **`View Compliance` Button**: Opens **Tenant Compliance Modal** displaying tenant insurance validity, ID verifications, and missing document notices.

#### 📝 Tenant Form
- **Full Name, Email, Phone Number**: Primary communication coordinates.
- **Date of Birth & Government ID**: Used for identity verification and legal compliance.
- **Emergency Contact**: Name, relationship, and contact phone number.
- **Employment & Income**: Current employer, job title, and monthly income.
- **Notes / Internal Comments**: Private landlord notes.

---

### 4. Leases & E-Signature Workflow
**Route:** `/dashboard` (Active Tab: `leases`)  
**When to Use:** Drafting residential tenancy agreements, setting rent amounts and payment dates, sending leases for digital signature, managing renewals, and archiving expired leases.

#### 🔘 Controls & Alerts
- **Overdue Payments Banner**: High-priority alert displaying tenants with overdue rent and a shortcut to send payment reminders.
- **`+ Create Lease` Button**: Opens the **Lease Form**.
- **Filter Tabs**: Filter by *All, Active, Pending Signature, Fully Signed, Expired, Terminated*.
- **Bulk Delete**: Delete multiple inactive or draft leases.

#### 📝 Lease Form
- **Property & Unit Selector**: Dropdown showing available properties and units.
- **Tenant Selector**: Select an existing tenant or select **"Create New Tenant"** inline.
- **Lease Dates**: Start Date, End Date (default 1-year auto-filled).
- **Financial Terms**: Monthly Rent Amount, Payment Due Day (e.g. 1st of month), Security Deposit Amount.
- **Utilities & Responsibilities**: Specify included utilities (Heat, Water, Electricity, Internet).
- **Custom Terms & Addendums**: Add pet clauses, smoking restrictions, parking clauses, or custom rules.
- **`Review & Finalize PDF` Button**: Launches the interactive **PDF Review & E-Signing Modal**.

#### 🖋️ Interactive PDF Review Modal (`PdfReviewModal`)
- **Visual PDF Document**: Displays the full Residential Tenancy Agreement with tenant, landlord, and property terms auto-injected.
- **Landlord Signature Section**: Sign on-screen using mouse/touch canvas, choose font-based signature, or upload image.
- **Draggable Signature Tags**: Position required signature, initial, and date tags for the tenant.
- **`Save as Draft`**: Saves lease data for later finalization.
- **`Finalize & Send for Signature`**: Locks the document, notifies tenant via email with secure token link (`/lease/:leaseId/review`), and marks status as `pending_signature`.

#### 📋 Lease Table Row Actions
- **`Review / Sign`**: Opens PDF Review Modal to sign or verify status.
- **`View Document`**: Opens signed PDF in **Document Preview** with download/print support.
- **`Renew Lease`**: Automatically creates a new 1-year lease draft starting the day after the current lease ends, copying rent and tenant details.
- **`Mark Expired`**: Changes active lease status to expired upon tenant departure.
- **`Delete`**: Removes draft or terminated leases.

---

### 5. Interactive Calendar
**Route:** `/dashboard` (Active Tab: `calendar`)  
**When to Use:** Viewing monthly rental deadlines, lease expirations, and scheduled maintenance dates on a unified timeline.

#### 🔘 Controls & Views
- **Month Navigation**: `ChevronLeft`, `ChevronRight`, and `Today` buttons.
- **Event Badges**:
  - 🟢 **Rent Due**: Highlight payments scheduled for that day.
  - 🔵 **Lease Expiry**: Highlight leases ending on that date.
  - 🟠 **Maintenance**: Highlight contractor visits and scheduled maintenance.
- **Day Click Panel**: Clicking any day opens the detail inspection drawer.
- **Quick-Add Dropdown on Selected Day**:
  - **`Add Lease`**: Pre-populates lease start date with the selected day.
  - **`Add Payment`**: Pre-populates payment due date with the selected day.
  - **`Add Maintenance`**: Pre-populates scheduled work order date with the selected day.

---

### 6. Payments & Stripe Transactions
**Route:** `/dashboard` (Active Tab: `payments`)  
**When to Use:** Tracking rent collections, recording manual cash/check/e-transfer payments, monitoring Stripe online payments, reviewing overdue accounts, and exporting financial ledgers.

#### 🔘 Controls & Toolbar
- **`Property Payment Summary`**: Top KPI cards showing total collected, total pending, and collection percentage broken down per property.
- **`Record Payment` Button**: Opens the **Payment Form**.
- **`Export CSV` Button**:
  - Opens **Export Modal** with filters by Property, Tenant, and Date Range.
  - Generates downloadable CSV including Property, Tenant, Amount, Type, Status, Due Date, Paid Date, and Notes.
- **Search Bar**: Instant search by tenant name or property address.
- **Filters**: Filter by Payment Status (*All, Paid, Pending, Overdue*), Payment Method (*All, Stripe, Cash, Cheque, Bank Transfer, e-Transfer*), and Property.
- **Pagination**: Supports 20 items per page with page jump buttons.

#### 📝 Payment Form
- **Lease / Tenant Selector**: Select target lease and tenant.
- **Payment Type**: Rent, Security Deposit, Late Fee, Utility, Parking, Locker, Other.
- **Amount & Due Date**: Numerical dollar amount and due date.
- **Payment Method**: Stripe (Online), Interac e-Transfer, Cash, Bank Cheque, Wire.
- **Payment Status**: Pending, Paid, Overdue.
- **Paid Date & Reference Notes**: Recording date and reference number.

#### 📋 Row Operations
- **`Mark Paid` Button**: Instant one-click confirmation that turns a `pending` payment into `paid` with the current date timestamp.
- **`Edit`**: Modify amount, notes, or payment type.
- **`Delete`**: Remove erroneous payment records.

---

### 7. Rental History & Background Verification
**Route:** `/dashboard` (Active Tab: `rental-history`)  
**When to Use:** Screening prospective tenants by requesting verified performance records and reference questionnaires directly from previous landlords.

#### 🔄 How the Workflow Operates:
1. **Landlord creates request**: Landlord enters applicant's name and email.
2. **Tenant receives consent link**: Tenant visits `/rental-history/consent/:token`, agrees to background disclosure, and enters previous landlord contact details.
3. **Previous Landlord receives reference form**: Landlord visits `/rental-history/submit/:token` and answers screening questions:
   - *Did the tenant pay rent on time?*
   - *Any lease violations, unauthorized guests, or noise complaints?*
   - *Was the property maintained in good condition?*
   - *Would you rent to this individual again?*
   - *Monthly rent amount and length of tenancy.*
4. **Verified record populates in dashboard**: Completed reference displays with verified checkmarks, ratings, and landlord notes.

#### 🔘 Controls & Tabs
- **`+ New Request` Button**: Opens **Rental History Request Modal** (validates plan search limits before opening).
- **Sub-Tab: Requests**: Displays active screening requests and their progress:
  - `Pending Consent`: Awaiting applicant's authorization.
  - `Consented`: Applicant completed form, questionnaires dispatched to references.
  - `Completed`: All reference evaluations received.
- **Sub-Tab: Records**: Searchable directory of verified rental performance cards (`RentalHistoryRecordCard`) showing previous landlord scores, payment punctuality, and property condition ratings.
- **`Refresh` Button**: Re-syncs screening statuses with the backend.
- **`Delete` (`Trash2` icon)**: Purges screening request and attached records.

---

### 8. Maintenance & Work Order Management
**Route:** `/dashboard` (Active Tab: `maintenance`)  
**When to Use:** Managing tenant repair tickets, assigning tasks to vendors/technicians, tracking estimated vs actual repair costs, and uploading resolution photos.

#### 🔘 Controls & Table Operations
- **`+ New Request` Button**: Opens **Maintenance Form**.
- **Search Bar**: Filters by ticket title, description, or property address.
- **Priority Badges**:
  - 🟢 **Low**: Minor cosmetic or non-urgent repairs.
  - 🔵 **Medium**: Standard repairs (dripping faucet, squeaky hinges).
  - 🟡 **High**: Significant malfunction (broken dishwasher, minor leak).
  - 🔴 **Emergency**: Immediate hazard (burst pipes, no heat in winter, electrical fire risk).
- **Status Dropdown**: Real-time status update (*New → Pending → In Progress → Completed → Cancelled*).
- **Bulk Action Toolbar**: Select multiple requests for bulk deletion.

#### 📝 Maintenance Form
- **Property & Unit Selection**: Choose target property; for multi-unit complexes, a unit dropdown automatically appears.
- **Tenant Assignment**: Associate ticket with tenant reporting the issue.
- **Category**: Plumbing, Electrical, HVAC, Appliance, Structural, Pest Control, General.
- **Priority**: Low, Medium, High, Emergency.
- **Vendor / Contractor**: Select preferred vendor from directory.
- **Cost Tracking**: Estimated Cost vs Actual Cost fields.
- **Dates**: Scheduled Date and Completed Date.
- **Photo Attachments**: Upload repair photos and receipts.

---

### 9. Document Compliance Center
**Route:** `/dashboard` (Active Tab: `documents`)  
**When to Use:** Centralizing leases, tenant insurance policies, government IDs, pet agreements, inspection sheets, and monitoring upcoming compliance expiration dates.

#### 📂 Sections & Sub-Tabs
1. **Directory**:
   - Master list of all documents categorized by: *Lease, Tenant Insurance, Government ID, Property Deed, Inspection Report, Vendor Contract, Other*.
   - Filter by Property, Category, Status (*Compliant, Expiring Soon, Expired, Missing, Pending Review*), and Warning Window (15, 30, 60 days).
   - Controls: **`Upload Document`**, **`Preview`**, **`Edit`**, **`Review & Approve`**, **`Download`**, **`Delete`**.
2. **Dashboard**:
   - Compliance health charts showing percentage of fully compliant tenants.
   - Donut charts of active policies and immediate action items (policies expiring in < 30 days).
3. **Compliance Rules Engine**:
   - Create mandatory rules (e.g., *Mandatory Tenant Liability Insurance $1,000,000*, *Annual Smoke Detector Check*).
   - Set auto-warning periods (e.g. notify tenant 30 days before insurance expiration).
4. **Requests Tracker**:
   - Track outbound document requests sent to tenants.
   - Status indicators: *Requested → Uploaded → Approved / Rejected*.
   - **`+ Send Document Request` Button**: Dispatches an email to a tenant requesting an updated policy or identification document.

---

### 10. Rental Applications Pipeline
**Route:** `/dashboard` (Active Tab: `applications`)  
**When to Use:** Reviewing tenant applications submitted through public links, screening applicant qualifications, and converting approved applicants into active leases.

#### 🔘 Controls & Views
- **`Copy Application Link` Button**: Copies landlord's unique referral link (`/apply?ref=:landlordId`) to share on Facebook Marketplace, Kijiji, Zillow, or Craigslist.
- **`Invite Applicant` Button**: Opens **Invite Modal** to dispatch a direct application invite to an applicant's email for a specific property.
- **View Mode Toggle**:
  - **List View**: Dense tabular display of all applicants with search and property filters.
  - **Pipeline (Kanban) View**: Visual recruitment-style board with columns:
    1. **Submitted**: Newly received applications.
    2. **Under Review**: Background or reference checks in progress.
    3. **Approved**: Application accepted.
    4. **Leased**: Converted to tenant and signed lease.

#### 📋 Application Action Buttons
- **`View Details`**: Opens full applicant profile (income, employer, landlord references, pets, vehicles, uploaded paystubs, and ID documents).
- **`Approve`**:
  - Option A: Approve application and automatically generate tenant record + draft lease.
  - Option B: Approve status only.
- **`Reject`**: Marks application as rejected with optional reason note.
- **`Request Info`**: Sends automated email prompting the applicant for additional documentation (e.g., recent paystub or reference phone number).
- **`Create Lease`**: Deep-links directly to the Lease Creation form pre-filled with the applicant's name and contact information.

---

### 11. Financial Reports & Analytics
**Route:** `/dashboard` (Active Tab: `reports`)  
**When to Use:** Reviewing cash flow, revenue trends, expense patterns, net operating profit, and occupancy health.

#### 🔘 Controls & Visualizations
- **Timeframe Selector**: Toggle between **Last 6 Months** and **Last 12 Months**.
- **Revenue vs Expenses Bar Chart**: Visual month-by-month financial comparison.
- **Net Operating Income (Profit) Trend Line**: Shows cash flow trajectory.
- **Occupancy Rate Graph**: Percentage of portfolio tenanted over time.
- **Maintenance Cost Distribution (Pie Chart)**: Categorical breakdown (Plumbing vs Electrical vs HVAC, etc.).
- **`Print / Export` Button**: Formats report for clean printing or PDF export.

---

### 12. Expense Tracking & Receipt Vault
**Route:** `/dashboard` (Active Tab: `expenses`)  
**When to Use:** Logging day-to-day property operational expenses, attaching digital receipts, and classifying tax-deductible items.

#### 🔘 Controls & Buttons
- **`+ Add Expense` Button**: Opens **Expense Form Modal**.
- **Search Bar**: Search by vendor name, description, or memo.
- **Filters**: Filter by Property and by Tax Year.
- **KPI Summary**: Total Expenses YTD, Average Monthly Expense, Top Category.

#### 📝 Expense Form
- **Property**: Select which property incurred the expense.
- **Category**: Maintenance & Repairs, Utilities, Insurance, Property Taxes, Legal & Professional Fees, Mortgage Interest, Management Fees, Advertising, Supplies, Other.
- **Amount & Date**: Numerical dollar expense and date paid.
- **Description / Memo**: Description of purchased items or work done.
- **Receipt Attachment**: Drag and drop receipt image or PDF (supports JPG, PNG, WEBP, PDF up to 5MB).
- **Row Actions**: One-click **View Receipt** (`Paperclip` / `ExternalLink`), **Edit**, and **Delete**.

---

### 13. Reminders, Chores & Automated Notices
**Route:** `/dashboard` (Active Tab: `reminders`)  
**When to Use:** Managing shared house chore rotations, scheduling weekly garbage/recycling alerts, issuing electric bill notices, and configuring automated rent reminders.

#### 🧹 Chores & Garbage Rotation Scheduler
- **Property Selector**: Select shared living property or student rental.
- **Drag-and-Drop Rotation Order (`GripVertical`)**: Re-order tenants to determine weekly rotation order.
- **Automated Monday Chore Alert**: Dispatches customizable email notifying current tenant of weekly cleaning responsibilities.
- **Automated Thursday Garbage Alert**: Dispatches friendly reminder to take bins to the curb for Friday collection.

#### ⚡ Utility & Electric Bill Splitter Notice
- **`Send Electric Reminder`**: Triggers immediate customized notification informing tenants of their utility share.

#### 🏠 Automated Rent Due Reminders
- **Schedule Toggle**: Enable/Disable automated monthly rent reminders.
- **Send Day Selector**: Choose trigger day of month (e.g., 28th of every month).
- **`Run Cron Test / Trigger Now`**: Manually fires notification job to test email deliverability.

#### ✏️ Template Editor
- Edit pre-built templates for chores, garbage, utilities, and rent dues with dynamic tokens (`{name}`, `{property}`).

---

### 14. Announcements & Tenant Broadcasts
**Route:** `/dashboard` (Active Tab: `announcements`)  
**When to Use:** Broadcasting important news, scheduled water/power shutdowns, parking maintenance, or holiday greetings to tenants.

#### 🔘 Controls & Buttons
- **`+ New Announcement` Button**: Opens **Announcement Form**.
- **Search Announcements**: Filter announcements by title or message text.
- **Priority Badges**:
  - 🔵 **Normal (Info)**: General announcements and friendly reminders.
  - 🟡 **Important (Notice)**: Inspection schedules, window washing, fire alarm testing.
  - 🔴 **Emergency (Alert)**: Immediate water shutoffs, severe weather alerts, parking bans.
- **Broadcast Reach**: Target **All Properties** or select a **Specific Property / Unit**.

---

### 15. Tax Estimator & Deductions Analyzer
**Route:** `/dashboard` (Active Tab: `tax`)  
**When to Use:** Estimating annual tax liabilities, reviewing deductible expenses, and preparing data for accountants during tax season.

#### 🔘 Controls & Dynamic Calculators
- **Tax Year Selector**: Switch between current tax year and previous tax year.
- **Estimated Tax Bracket Slider**: Adjust marginal tax rate (15% to 45%) to recalculate estimated taxes in real time.
- **Financial Cards**:
  - **Gross Rental Income**: Sum of all collected rents and fees.
  - **Total Tax Deductions**: Aggregated deductible expenses (Repairs, Insurance, Mortgage Interest, Property Taxes, Utilities).
  - **Net Taxable Rental Income**: Gross Income minus Deductible Expenses.
  - **Estimated Tax Liability**: Calculated payable tax based on selected bracket.
- **Deduction Categories Table**: Breakdown of tax categories ready for schedule submission.

---

### 16. History & Activity Audit Log
**Route:** `/dashboard` (Active Tab: `history`)  
**When to Use:** Reviewing audit logs for accountability, tracing who modified a lease, verifying when a payment was marked paid, or auditing tenant profile edits.

#### 🔘 Controls & Filters
- **Sub-Tabs**:
  - **Property History**: Timeline of changes to properties, units, rent adjustments, and structural updates.
  - **Tenant History**: Timeline of changes to tenant profiles, lease signing events, and payments.
- **Activity Type Filter**: Filter by *Created, Updated, Deleted, Status Changed, Payment Recorded, Maintenance Logged*.
- **Date Range Filter**: Filter by *Today, Last 7 Days, Last 30 Days, All Time*.
- **Audit Table**: Shows exact timestamp, operator, affected entity, action description, and previous vs new value state diffs.

---

### 17. Tenant Portal Management (Landlord View)
**Route:** `/dashboard` (Active Tab: `tenant-portal`)  
**When to Use:** Viewing tenant portal adoption, confirming which tenants have registered accounts, and reviewing individual tenant activity.

#### 🔘 Controls & Cards
- **Tenant Filter**: Toggle between **Active Tenants** and **All Tenants**.
- **Tenant Summary Cards**: Shows active lease count, total payments logged, pending payments, and open maintenance requests.
- **Quick Status Indicators**: Green/Red tags showing if tenant has logged into the portal and paid on time.

---

### 18. Settings, Organization & Billing
**Route:** `/dashboard` (Active Tab: `settings`)  
**When to Use:** Configuring business profile, Canadian postal validation, switching organizations, managing subscription tiers, and changing passwords.

#### 🏢 Landlord & Business Profile
- **Fields**: Full Name, Company / Trade Name, Phone Number, Email, Address Line 1 & 2, City, Province (with Canadian province selector), and Postal Code (validated against Canadian `A1A 1A1` standards).
- **`Save Profile` Button**: Commits profile details used on generated lease agreements.

#### 💳 Subscription & Billing
- **Plan Status**: Free, Starter, Pro, Enterprise.
- **`Upgrade Plan` Button**: Opens Pricing Modal to unlock premium features and unit limit expansions.
- **`Cancel Subscription` Button**: Manages downgrade and billing portal options.

---

## 📱 Tenant Portal Guide (Tenant View)
**Route:** `/tenant-portal`  
**When to Use:** When logged in as a tenant to manage rental payments, maintenance tickets, and documents.

### 1. Overview Dashboard
- **Active Lease Card**: Shows rented property address, monthly rent amount, payment due date, and landlord contact details.
- **Account Summary**: Current balance, next payment date, and open ticket count.

### 2. Payments Tab (`PaymentsTab`)
- **`Pay Rent Online` Button**: Initiates secure Stripe Checkout session supporting credit card, debit card, or Apple Pay.
- **Payment History Table**: Complete history of past rent payments with status badges (*Paid, Pending, Overdue*) and download receipt links.

### 3. Maintenance Tab (`MaintenanceTab`)
- **`+ Submit Request` Button**: Opens ticket submission modal with title, description, category, priority, and photo upload.
- **Live Ticket Tracker**: Track status progression in real time (*New → Assigned → In Progress → Completed*).
- **`Edit Request` / `Cancel Request`**: Allows tenant to update details or withdraw resolved tickets.

### 4. Documents & Compliance Tab
- **Signed Lease**: Direct download and preview of executed PDF agreement.
- **Upload Compliance Documents**: Upload tenant insurance certificate, government ID, or utility confirmation.

### 5. Rental History Tab
- View pending background verification requests and give consent.

---

## 🛡️ Platform Admin Portal
**Route:** `/admin`  
**When to Use:** Platform super-administrators managing system metrics, user accounts, and organizations.

### 1. System Overview
- Total registered landlords, tenants, properties, and active leases across the entire platform.
- Total transaction volume processed through Stripe.

### 2. Landlords Directory
- List of all landlord accounts, company names, owned property counts, and active subscription plans.

### 3. Tenants Directory
- Master list of all platform tenants and their assigned landlords.

### 4. Global Activity Log
- System-wide audit logs showing authentication attempts, database migrations, and operational events.

---

## 🌐 Public Portals & External Flows

### 1. Public Application Form (`/apply`)
- **URL**: `https://your-domain.com/apply?ref=:landlordId`
- **Purpose**: Prospective tenants complete a multi-step digital application:
  - Personal Details (Name, Phone, Email, Current Address).
  - Desired Move-in Date & Lease Duration.
  - Employment & Proof of Income (Upload recent pay stubs).
  - Previous Landlord References.
  - Pet details, Vehicle information, and Emergency contacts.
  - Identity verification (Government photo ID upload).
- Automatically routes into the landlord's **Applications Pipeline** under `Submitted`.

### 2. Public Lease Review & E-Signing (`/lease/:leaseId/review`)
- **URL**: Sent via email to tenant upon lease finalization.
- **Purpose**: Allows tenant to inspect terms, initial clauses, and sign electronically on any device without requiring a pre-existing user account. Once signed, marks lease as `fully_signed` and notifies the landlord.

### 3. Tenant Consent Portal (`/rental-history/consent/:token`)
- **URL**: Dispatched to prospective tenant during background check.
- **Purpose**: Complies with privacy laws by gathering explicit authorization and reference landlord contacts.

### 4. Landlord Reference Portal (`/rental-history/submit/:token`)
- **URL**: Dispatched to applicant's previous landlord.
- **Purpose**: A fast mobile-friendly evaluation form where previous landlords verify rent payment reliability, cleanliness, and lease compliance.

---

## 🛠️ Installation & Development Setup

### Prerequisites
- Node.js 18+ and npm
- Supabase Project & Credentials
- Stripe Account (for online rent payments)

### 1. Clone and Install Dependencies
```bash
# Frontend
cd rentpulse-ui
npm install

# Backend API (if running Express sidecar)
cd ../rentpulse-api
npm install
```

### 2. Configure Environment Variables
Create `.env` inside `rentpulse-ui/`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_URL=http://localhost:5000/api
```

### 3. Start Development Servers
```bash
# Start Vite UI
npm run dev

# Starts at http://localhost:5173
```
