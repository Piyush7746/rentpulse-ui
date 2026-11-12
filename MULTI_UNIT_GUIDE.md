# 🏢 Multi-Unit Apartment Complex — Complete User Guide

> This guide explains every section and sub-section of the Multi-Unit Property module in RentPulse, with real-life examples so you always know what to use and when.

---

## How to Access a Multi-Unit Property

1. Go to **Dashboard → Properties**
2. Click on any property marked as a **Multi-Unit** or Apartment Complex
3. You'll land inside the **Multi-Unit Property View** — the central command center for that building

---

## 📋 The Module Menu

The modules are grouped into 4 categories. Think of them as **departments** of the building:

| Category | Modules Inside |
|---|---|
| Units & Layout | Stacking Grid, List View |
| Leasing & Marketing | Leasing, Listings |
| Operations & Maintenance | Facilities, Maintenance, Packages, Inspections |
| Management & Records | Financials, Compliance |

---

## 🏗️ UNITS & LAYOUT

### 1. Stacking Grid
**What it is:** A visual, floor-by-floor map of all units in the building. Each unit appears as a colored card showing its unit number, status, and tenant info.

**Unit Status Colors:**
| Status | Meaning |
|---|---|
| 🟢 Occupied | Tenant is actively living there |
| ⚪ Vacant | Empty and available |
| 🟡 Notice Given | Tenant is moving out soon |
| 🔴 Maintenance | Unit is under repair |
| 🟠 Renovation | Being renovated before re-leasing |
| 🔵 Reserved | Held for an incoming tenant |
| ⬛ Inactive | Taken offline (e.g., storage conversion) |

**Real-life use case:**
> You manage *Grandview Towers*, a 120-unit building across Tower A and Tower B. You open the Stacking Grid to see at a glance which floor-3 units in Tower A are vacant. You filter by "Vacant" and instantly see 4 units that need to be filled this month.

**What you can do:**
- Filter by Building (Tower A / Tower B)
- Filter by Floor
- Filter by Status (Vacant, Occupied, etc.)
- Search by unit number or tenant name
- Click any unit card → Opens the **Unit Detail Modal**

---

### Unit Detail Modal
**What it is:** When you click a unit in the grid or list, a slide-over panel opens with full details about that specific unit.

**Information shown:**
- Unit number, floor, building
- Current tenant name + contact
- Lease start/end date, monthly rent
- Unit size (sq ft), bedrooms, bathrooms
- Assigned parking spot and storage locker
- Current status badge

**Actions available:**
- Create a lease for this unit directly
- Change the unit's status
- View the full tenant profile

**Real-life use case:**
> A property manager clicks on unit 204 and sees the lease expires in 30 days. She immediately creates a lease renewal offer from the same modal without navigating away.

---

### 2. List View
**What it is:** A sortable table/list of all units, grouped by building. Shows key info (unit, floor, tenant, rent, status) in a compact row format.

**When to use it instead of the Grid:**
- When you want to see many units quickly without a visual layout
- When you want to sort by rent price, floor, or status
- When you're looking for a specific unit by number

**Real-life use case:**
> The owner wants a list of all units above floor 5 that are occupied — he uses List View and sorts by floor to find them instantly.

---

## 🔑 LEASING & MARKETING

### 3. Leasing
**What it is:** The full leasing pipeline. Tracks potential tenants from first inquiry all the way to a signed lease. Has **4 sub-tabs**.

---

#### Leasing → Dashboard
**What it is:** A visual pipeline showing how many people are at each stage of becoming a tenant.

**Pipeline Stages:**
```
Prospects → Showings → Applications → Approved ✅
```

**KPIs shown:**
- Number of active prospects
- Upcoming showings scheduled this week
- Applications pending review
- Applications approved and ready for lease

**Real-life use case:**
> The leasing manager opens the dashboard Monday morning. She sees 12 prospects, 3 showings this week, 2 pending applications. She knows she needs to follow up with the applications today.

---

#### Leasing → Vacancies
**What it is:** A dedicated grid showing only vacant units with their details and marketing status.

**What each card shows:**
- Unit number and floor
- Size, bedrooms, bathrooms
- Asking rent price
- How long it's been vacant ("Vacant for 18 days")
- Quick action buttons: **Invite Applicant**, **Schedule Showing**, **View Applications**

**Real-life use case:**
> Unit 307 has been vacant for 3 weeks. The leasing agent clicks "Invite Applicant" on that unit, enters a prospect's email, and the prospect receives a direct link to apply online for unit 307 specifically.

---

#### Leasing → Prospects
**What it is:** A directory of all people who have expressed interest in renting a unit in this building. They are leads — not yet tenants.

**What a prospect record contains:**
- Full name, email, phone
- Which unit(s) they are interested in
- Stage (Prospect → Showing Scheduled → Application Sent)
- Notes from the leasing agent
- Date added

**Actions:**
- Send an application invite directly to their email
- Convert to a showing
- Archive if no longer interested

**Real-life use case:**
> A potential tenant called asking about 2-bedroom units. The leasing agent adds them as a prospect, notes "Interested in units on floors 4-6, budget $2,500/mo, needs parking." Three days later the agent sends them an invite to apply for unit 412.

---

#### Leasing → Showings
**What it is:** A calendar view of all property tours/showings — both scheduled and completed.

**What you can do:**
- View upcoming showings in a weekly/monthly calendar layout
- Add a new showing (prospect name, unit to tour, date/time, agent)
- See past showings and mark their outcome (Interested / Not Interested / Application Sent)
- Link directly from the Vacancies tab → the showing is pre-filled with the unit

**Real-life use case:**
> A prospect wants to see unit 210 on Thursday at 2pm. The leasing agent opens Showings, clicks "New Showing", selects the prospect, selects unit 210, picks Thursday 2pm. The showing appears on the calendar and the agent gets a reminder.

---

### 4. Listings
**What it is:** Manage the public-facing marketing listings for vacant units — the "for rent" posts.

**What you can do:**
- Create/edit a listing for a vacant unit with photos, description, amenities
- Set the listed rent price and availability date
- Mark a listing as Active or Paused
- Track how many views/inquiries each listing has received

**Real-life use case:**
> Unit 501 just became vacant. The property manager creates a listing: uploads 6 photos, writes a description ("Bright corner unit with city views, in-suite laundry"), sets the rent at $2,800/mo, and marks it Active. The listing generates a shareable public URL.

---

## ⚙️ OPERATIONS & MAINTENANCE

### 5. Facilities
**What it is:** Manage all shared building resources — parking, storage, amenities, and common areas. Has **5 sub-tabs**.

---

#### Facilities → Overview
**What it shows:**
- Parking utilization (e.g., 87 of 100 spots assigned, 5 EV spots available)
- Storage locker utilization (e.g., 42 of 50 lockers rented)
- Amenity bookings for today (e.g., gym has 8 bookings, pool has 3)
- Pending amenity approvals
- Total monthly facility revenue (parking + storage combined)

**Real-life use case:**
> The building manager checks the Overview every morning. Today it shows 12 pending pool bookings that need approval and 3 EV parking spots open. He approves the bookings and notes the EV availability for a prospect who needs one.

---

#### Facilities → Parking & EV
**What it is:** Full management of all parking spots in the building.

**Features:**
- See every parking spot (P1-01, P1-02, etc.) with its assignment status
- Assign/unassign spots to tenants or units
- Mark spots as EV-capable
- Track monthly parking fees per spot
- See which spots are unassigned and available

**Real-life use case:**
> Tenant in unit 302 just bought an EV car and requests an EV-capable spot. The manager opens Parking & EV, filters for "EV Available", finds spot B-04 is free, assigns it to the tenant, and sets the monthly fee to $75/mo.

---

#### Facilities → Storage Lockers
**What it is:** Manage all storage lockers in the building.

**Features:**
- List of every locker (S-001, S-002, etc.) with size (small/medium/large)
- Assign lockers to tenants
- Track monthly storage fees
- See which lockers are vacant

**Real-life use case:**
> A tenant in unit 108 needs extra storage for the winter. The manager opens Storage Lockers, finds locker S-015 (medium, $45/mo) is available, assigns it to the tenant, and the charge is automatically added to their account.

---

#### Facilities → Amenities & Guest Suites
**What it is:** Manage bookable shared spaces like gym, pool, rooftop, party room, guest suites, etc.

**Features:**
- Create/edit amenity listings (name, max capacity, booking rules, fees)
- Set availability hours and blackout dates
- Approve or reject booking requests
- See the bookings calendar for each amenity
- Charge fees per booking (e.g., party room: $150/day)

**Real-life use case:**
> Tenant in unit 602 wants to book the rooftop terrace for a birthday party on Saturday. They request through the tenant portal. The manager sees the request under Pending Approvals, verifies no conflicts, and approves it. The $100 event fee is billed to the tenant.

---

#### Facilities → Central Assignments
**What it is:** A master view showing every tenant's facility assignments in one place.

**Shows:**
- Each unit → which parking spot → which storage locker → what amenity memberships
- Total monthly facility charges per unit
- Any unassigned tenants (no parking/storage yet)

**Real-life use case:**
> A new property manager inherits the building. She opens Central Assignments to quickly understand who has what. She notices 5 units have parking but no storage assigned — she follows up with those tenants.

---

### 6. Maintenance
**What it is:** Full maintenance management with work orders. Has **4 sub-tabs**.

---

#### Maintenance → Work Orders (Kanban)
**What it is:** A drag-and-drop kanban board tracking all maintenance requests.

**Columns (Stages):**
```
Open → In Progress → Awaiting Parts → Completed
```

**Each card shows:**
- Issue title and description
- Which unit it's for
- Priority (Low / Medium / High / Urgent)
- Category (Plumbing, Electrical, HVAC, Appliance, etc.)
- Assigned technician
- Date reported and target completion date

**Real-life use case:**
> Tenant in unit 215 reports a leaking faucet. A work order is created and starts in "Open". The manager assigns it to their plumber who drags it to "In Progress". Faucet is fixed — dragged to "Completed". The tenant gets notified automatically.

---

#### Maintenance → Technicians
**What it is:** Manage in-house maintenance staff.

**Features:**
- Add technicians with their skills (Electrical, HVAC, Plumbing, General)
- See each technician's current workload and open order count
- Assign work orders to specific technicians

**Real-life use case:**
> The building has 2 in-house technicians. John specializes in electrical, Maria in plumbing. The Technicians view shows John has 4 open orders and Maria has 2 — the manager knows not to overload John with another electrical request today.

---

#### Maintenance → Vendors
**What it is:** Directory of external contractors and service companies.

**Features:**
- Store vendor contact info, specialty, and rate
- Link vendors to work orders
- Track cost of vendor work orders for financial reporting

**Real-life use case:**
> The building's elevator needs a major repair. The in-house team can't handle it. The manager opens Vendors, finds "Metro Elevator Co." in the directory, creates a work order assigned to that vendor, and the cost is recorded.

---

#### Maintenance → Preventive
**What it is:** Scheduled recurring maintenance tasks that happen on a regular basis — regardless of a tenant complaint.

**Examples of preventive tasks:**
- HVAC filter replacement — every 3 months
- Fire alarm testing — every 6 months
- Roof inspection — annually
- Boiler servicing — every winter

**Features:**
- Set up recurring tasks with due dates and intervals
- Assign to a technician or vendor
- Mark complete and auto-reschedule for next interval

**Real-life use case:**
> The manager sets up a preventive task: "Replace HVAC filters in all units" scheduled for September 1st. The system auto-schedules the next one for December 1st once completed. No calendar reminders needed — it's automatic.

---

### 7. Packages & Delivery
**What it is:** Track all parcel deliveries received at the building for tenants.

**Features:**
- Log incoming packages (carrier, unit recipient, date received)
- Mark as "Picked Up" when the tenant collects it
- Notify tenants automatically when a package arrives
- See outstanding packages that haven't been picked up

**Real-life use case:**
> The concierge receives 12 packages on Monday. They log each one: "Unit 304 — Amazon, received Nov 1." Tenants in those units automatically get an email: *"A package is waiting for you at the front desk."* By end of day, 9 are picked up — 3 are still outstanding and visible in the list.

---

### 8. Inspections
**What it is:** Create and manage property inspections — move-in, move-out, periodic, and emergency.

**Features:**
- Schedule an inspection with date, time, unit, and inspector
- Use digital checklists (appliances, walls, floors, fixtures, etc.)
- Attach photos as evidence for each checklist item
- Mark items as Pass / Fail / Needs Attention
- Generate a PDF inspection report to share with tenants
- Track full inspection history per unit

**Real-life use case:**
> A tenant in unit 408 is moving out. The manager schedules a move-out inspection for the last day. On the day, they walk through the unit, checking every item on the checklist. They photograph a damaged wall and mark it "Fail". The PDF report is sent to the tenant and used to justify a deduction from their security deposit.

---

## 💰 MANAGEMENT & RECORDS

### 9. Financials
**What it is:** A financial overview of the entire building's revenue and performance. Has **3 views**.

---

#### Financials → Overview
**Shows:**
- Total monthly rent collected vs. expected
- Occupancy rate (% of units occupied)
- Net Operating Income (NOI = Revenue − Expenses)
- Month-over-month revenue trend chart

**Real-life use case:**
> The building owner reviews Financials at end of month. Total rent collected = $245,000 (expected $252,000). The $7,000 gap is from 3 late payers. Expenses were $62,000. NOI = $183,000. The owner shares this summary with their accountant.

---

#### Financials → Rent Roll
**What it is:** A complete official rent roll — the standard document used in real estate showing every unit, its tenant, and lease terms.

**Shows for each unit:**
- Unit number, tenant name
- Lease start and end date
- Monthly rent, deposits held
- Payment status for current month

**Real-life use case:**
> A bank asks for the building's rent roll as part of a mortgage refinancing. The manager downloads it as a PDF/CSV and sends it directly. All the data is accurate and up to date.

---

#### Financials → Delinquency
**What it is:** A list of tenants who are late on their rent payments.

**Shows:**
- Tenant name, unit
- Amount overdue and how many days late
- Last payment date

**Real-life use case:**
> The manager checks Delinquency on the 5th of every month. This month 4 tenants are overdue. She sends each a reminder notice from the system and notes to follow up in 3 days.

---

### 10. Compliance
**What it is:** Track building-wide compliance requirements — legal documents, safety certificates, insurance, and tenant document collection.

**Features:**
- Upload and track building certificates (Fire Safety, Elevator Inspection, Boiler Certificate, Insurance)
- Set expiry dates and receive alerts before documents expire
- Track which tenants have submitted required documents (ID, references, income proof)
- See overall compliance score for the building

**Real-life use case:**
> The building's fire safety certificate expires in 30 days. The Compliance tab shows a red warning badge. The manager books an inspection, gets the new certificate, uploads it. The warning clears. At audit time, all certificates are in one place.

---

## 🔔 Quick Reference Summary

| Module | Use It When You Want To... |
|---|---|
| **Stacking Grid** | See a visual map of all units and their status at a glance |
| **List View** | Browse units in a sortable table format |
| **Leasing → Dashboard** | Check the pipeline: prospects → showings → applications |
| **Leasing → Vacancies** | See which units need to be filled and invite applicants |
| **Leasing → Prospects** | Track people who are interested in renting |
| **Leasing → Showings** | Schedule and manage property tours |
| **Listings** | Create public "For Rent" listings for vacant units |
| **Facilities → Overview** | See parking, storage, and amenity utilization at a glance |
| **Facilities → Parking & EV** | Assign/manage parking spots including EV chargers |
| **Facilities → Storage** | Assign storage lockers and track fees |
| **Facilities → Amenities** | Manage bookable spaces (gym, pool, party room) |
| **Facilities → Assignments** | See a master view of all tenant facility assignments |
| **Maintenance → Work Orders** | Track and manage maintenance requests via Kanban board |
| **Maintenance → Technicians** | Manage in-house maintenance staff and their workload |
| **Maintenance → Vendors** | Directory of external contractors and service companies |
| **Maintenance → Preventive** | Schedule recurring maintenance tasks (HVAC, fire alarms, etc.) |
| **Packages** | Log incoming deliveries and notify tenants |
| **Inspections** | Conduct digital move-in/move-out/periodic unit inspections |
| **Financials → Overview** | Monthly revenue summary, NOI, and performance trends |
| **Financials → Rent Roll** | Official list of all tenants, rents, and lease terms |
| **Financials → Delinquency** | See who owes money and how many days they are overdue |
| **Compliance** | Track building certificates, insurance, and document expiry |
