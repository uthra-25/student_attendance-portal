# CampusAttend — Student Attendance & Leave Request Portal (RBAC)

**Frontend Assessment Project — College / Student Attendance & Leave Management System**  
**Assigned Roles:** Student (`Uthra S` • Reg: `717822P101`) vs Faculty Advisor (`Dr. K. Ramanathan` • Dept of CSE)  
**Theme & Visual Identity:** Clean Light Academic Interface (`#F8FAFC`, `#FFFFFF`, `#1E293B`, `#64748B`, `#E2E8F0`, `#334155`, `#6366F1`) — Built strictly following institutional guidelines without dark-neon/AI tropes.

---

## 🌟 Executive Summary & Key Highlights

**CampusAttend** is a production-grade, mobile-responsive academic attendance and leave/on-duty management portal designed to streamline university workflows between students and faculty advisors. Built with modern frontend standards, it guarantees complete **Role-Based Access Control (RBAC)**, type-safe API communication via **Axios**, and dynamic attendance re-calculation upon leave approvals and exemption grants.

---

## 🛠️ Mandatory Tech Stack & Architecture

- **Framework:** Next.js 14 (App Router) + React 18
- **Language & Typesafety:** TypeScript (Strict Type Contracts)
- **Styling:** Tailwind CSS (Light academic palette, custom subtle scrollbars, responsive layouts)
- **Data Fetching Layer:** Axios with strongly typed request/response contracts
- **Mock Backend & Storage:** Next.js Route Handlers (`/api/*`) with LocalStorage state persistence
- **Icons & Micro-interactions:** Lucide React
- **Automated Testing:** Playwright E2E Test Suite

---

## 👥 RBAC Roles & Feature Matrix

| Feature Module | Student (`Uthra S`) | Faculty Advisor (`Dr. K. Ramanathan`) |
| :--- | :---: | :---: |
| **Subject-Wise Metrics Breakdown** | ✅ Clean Rows & Cards with 75% Cutoff Marker | ✅ Full Batch Matrix |
| **Multi-Semester Filter (Sem 1–8)** | ✅ Dynamic Filter & Historical View | ✅ Class Committee Overview |
| **Submit Leave / OD Requests** | ✅ Smart Leave Analysis (Projected Attendance) | 🔒 Disabled for Students |
| **Approve / Reject Leave Requests** | 🔒 Access Restricted | ✅ Review Queue with Custom Remarks |
| **Low-Attendance Alert List (<75%)** | ⚠️ Attendance Health & Warning Indicators | ✅ Batch Alerts (<65% Critical, 65-74% Alert) |
| **Student Intervention Profile** | 🔒 Access Restricted | ✅ View Deficit Hours, Parent Contacts, Send Notice |
| **Add Exemption Notes** | 🔒 Access Restricted | ✅ Add Exemption (+Credits, Dynamic Attendance Update) |
| **Attendance Simulator** | ✅ "What-If" Classes Stepper & Risk Indicator | ✅ Deficit Analysis |
| **Attendance Recovery Planner** | ✅ 75% Recovery Target & Action Checklist | ✅ Intervention Strategy |
| **Digital Clearance Slip / OD Pass** | ✅ Printable Pass with Verification QR | ✅ Verify & Issue Official Endorsements |
| **Export Institutional Deficit Report** | 🔒 Restricted | ✅ 1-Click CSV & Official Notice Generator |

---

## 🚀 Standout Innovations

1. **Attendance Risk Analysis & Health Component**:
   - Clean summary cards and progress bar indicating current standing against the mandatory 75% requirement.
2. **Attendance Simulator (What-If Tool)**:
   - Stepper controls (`[-] X classes [+]`) to simulate attendance projections and calculate risk levels.
3. **Attendance Recovery Planner**:
   - Precise calculation of required consecutive classes needed to recover above 75% threshold with actionable checklist.
4. **Smart Leave Analysis**:
   - Live projected attendance calculation within the Leave/OD application form (e.g., `76% → 73%`).
5. **Faculty Early Warning System**:
   - Clean list of students falling below 75% with one-click access to detailed profiles.
6. **Student Intervention Profile**:
   - Modal displaying course deficit breakdown, parent contact information, and quick warning notice dispatcher.
7. **Exemption Notes with Dynamic Recalculation**:
   - Faculty can record exemptions with instant `"Exemption recorded successfully."` toast and live attendance update.
8. **Attendance Timeline / Lecture Log**:
   - Period-wise classroom biometric entries and scheduled lecture sessions.

---

## ⚡ Quick Setup & Run Instructions

```bash
# 1. Clone the repository
git clone https://github.com/uthra-s/campus-attend.git
cd campus-attend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Navigate to http://localhost:3000
```

---

## 📜 Conventional Commit Log Example

```
feat: implement subject-wise attendance metrics and semester filter (student portal)
feat: add leave and on-duty application modal with smart projected attendance impact
feat: build faculty advisor review queue with approve/reject remarks and OD credit engine
feat: implement low-attendance alert list (<75%) and student intervention profile
feat: introduce Attendance Simulator and Recovery Planner
feat: add exemption notes management with dynamic attendance recalculation
feat: generate verifiable digital clearance slip with QR code
refactor: redesign visual identity with light academic theme (CampusAttend)
docs: update comprehensive README with RBAC matrix and architecture documentation
```
