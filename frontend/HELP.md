# ReLoop Frontend Documentation

## Table of Contents
1. [Navigation Endpoints & Features](#navigation-endpoints--features)
2. [UI/UX Style Guide](#uiux-style-guide)
3. [Component Architecture](#component-architecture)
4. [Development Guidelines](#development-guidelines)

---

## Navigation Endpoints & Features

Based on the sidebar navigation, here are all the pages and what they should do:

### ✅ `/` (Login Page) - COMPLETE
- Modern dark login interface
- Email and Passkey authentication options
- Animated security illustration
- Enterprise branding

### ✅ `/dashboard` - COMPLETE
- Overview of all authentication activity
- 6 KPI cards (Auth Requests, Blocked Logins, Pending Approvals, Active PAM Sessions, High Risk Sessions, Active Users)
- Authentication trend line chart (24h activity)
- Trust distribution pie chart
- Active PAM sessions table with time remaining progress bars
- Recent login requests table (clickable rows open detail drawer)
- Recent events timeline
- Real-time metrics and status indicators

### 🚧 `/trust-policy` - TO BUILD (Flagship Page)
**Purpose:** The core feature - define how trust is calculated

- **Overview Cards**: Current policy summary, total parameters, active rules
- **Trust Parameters Table**:
  - Toggle enable/disable
  - Parameter name and description
  - Weight slider (0-100)
  - Impact (Positive/Negative toggle)
  - Category (Device, Network, Behavior, Location, Time)
  - Edit/Delete actions
  - Add custom parameter button
- **Trust Simulator** (Sticky sidebar):
  - Input fields: Device trust, Location, Network (VPN), Browser, Behavior %, Time
  - "Calculate Trust" button
  - Output: Trust score gauge, decision badge, breakdown chart, reasoning text
- **Decision Rules Builder** (Visual drag & drop):
  - If trust >= 90 → Instant Login
  - If trust >= 70 → Passkey Required
  - If trust >= 50 → Passkey + Biometrics
  - If trust < 40 → Reject
  - Add/Edit/Delete rules
  - Visual flow diagram

### 🚧 `/access-center` - TO BUILD (Complex Multi-Tab Page)
**Purpose:** Manage roles, privileges, approvals, and PAM sessions

**Tab 1: Roles**
- Role cards grid with color coding
- Users count, privileges count
- Click to view role details drawer
- Assign/revoke roles

**Tab 2: Privileges**
- Enterprise table with columns:
  - Privilege name & description
  - Resource & Action
  - Risk level badge
  - Minimum trust score
  - JIT duration
  - Auto-revoke toggle
  - Requires approval checkbox
  - Requires reason checkbox
  - Requires ticket checkbox
  - Monitoring enabled toggle
- Filter by risk level
- Search functionality

**Tab 3: Privilege Boundaries**
- Matrix view (Role vs Privilege)
- Checkbox grid showing what roles have what privileges
- Bulk assign/revoke

**Tab 4: Exclusions**
- Policy builder UI
- Permanent exclusions list
- Conditional exclusions (if X then Y)
- Time-based exclusions
- AI-based exclusions

**Tab 5: Approval Workflows**
- Visual node editor (like Zapier/n8n)
- Flow builder with drag & drop
- Example: Developer → Team Lead → Security → Execute
- Configure approvers, timeout, auto-approve conditions

**Tab 6: Action Risk Library**
- List of all possible actions
- Risk slider (Low → Medium → High → Critical)
- Color-coded risk levels
- Default risk assignments

**Tab 7: Active PAM Sessions**
- Full table (expanded from dashboard)
- Progress bars for remaining time
- "Extend" button
- "Revoke" button
- "Investigate" button (opens detail drawer)
- Real-time countdown

**Tab 8: Approval History**
- Timeline view of all approval requests
- Approved/Denied/Pending status
- Approval chain visualization
- Reason and timestamp

### 🚧 `/users` - TO BUILD
**Purpose:** User directory with detailed trust profiles

- **User Directory**:
  - Searchable table
  - Filters: Department, Role, Trust Score range, Status
  - Columns: Name, Email, Department, Role, Trust Score, Status, Last Login
  
- **Trust Passport** (Drawer on user click):
  - **Identity Section**: Photo, name, email, department, role
  - **Devices Section**: List of registered devices with trust status
  - **Trust Section**: Current score, historical chart, breakdown
  - **Privileges Section**: Current privileges, expiry times
  - **Timeline Section**: Recent activity log
  - **Sessions Section**: Active and past sessions
  - **Risk History**: Chart of risk events over time

### 🚧 `/audit` - TO BUILD (Datadog-style)
**Purpose:** Enterprise log explorer

- **Filters Bar** (Sticky top):
  - Date range picker
  - Action dropdown (login, deploy, access, modify, etc.)
  - User search
  - Department filter
  - Risk level filter
  - Advanced search query builder

- **Log Timeline**:
  - Each row is expandable
  - Compact view: Timestamp, User, Action, Result badge
  - Expanded view shows:
    - Trust score at time of action
    - Action risk level
    - Decision and reasoning
    - IP address and location
    - Device information
    - Full metadata JSON viewer

- **Export Options**:
  - CSV export
  - JSON export
  - PDF report
  - Custom date range

### 🚧 `/analytics` - TO BUILD (Executive Dashboard)
**Purpose:** High-level insights and trends

**Charts:**
- **Trust Distribution Over Time** (Line chart)
- **Department Trust Comparison** (Bar chart)
- **Average Approval Times** (Bar chart)
- **Risk Trends** (Stacked area chart: Low, Medium, High, Critical)
- **Most Triggered Rules** (Horizontal bar chart)
- **Top Privileges Used** (Donut chart)
- **Blocked Actions by Reason** (Bar chart)
- **AI Decisions Impact** (Metric cards with trends)

**Filters:**
- Date range
- Department
- Export to PDF

### 🚧 `/sdk` - TO BUILD (Developer Portal)
**Purpose:** Developer resources and API management

**Sections:**
- **API Keys**:
  - Table of keys with name, created date, last used, status
  - "Create New Key" button
  - Copy key button
  - Revoke key button
  - Permissions selector

- **OAuth Clients**:
  - Client ID, Client Secret
  - Redirect URIs
  - Active/Inactive status

- **Webhooks**:
  - URL, Events subscribed, Secret, Status
  - Test webhook button
  - Last triggered timestamp

- **SDK Downloads**:
  - Cards for different languages
  - JavaScript/TypeScript
  - Python
  - Go
  - Java
  - Download buttons

- **Code Samples**:
  - Tabbed code examples
  - Authentication flow
  - Trust score check
  - Privilege request
  - Syntax highlighting

- **Documentation Cards**:
  - API Reference
  - Quickstart Guide
  - Webhooks Guide
  - SDK Documentation

### 🚧 `/settings` - TO BUILD
**Purpose:** Platform configuration

**Tabs:**

1. **Organization**
   - Company name, logo
   - Time zone
   - Default trust threshold
   - Session timeout

2. **Notifications**
   - Email notifications toggles
   - Slack integration
   - Webhook alerts
   - Low trust score alerts
   - Failed login alerts

3. **Security**
   - Password policy
   - MFA requirements
   - Session management
   - IP whitelisting
   - Device registration policy

4. **Appearance**
   - Theme (only dark for now)
   - Logo upload
   - Brand colors
   - Email templates

5. **Administrators**
   - Admin users table
   - Add/remove admins
   - Role assignments

6. **Integrations**
   - Cards for integrations
   - SAML/OIDC setup
   - SIEM integrations
   - Identity providers

---

## UI/UX Style Guide

### Design Philosophy

We're building a **premium enterprise SaaS platform** that feels like:
- **Linear** - Clean, minimal, lots of white space
- **Vercel** - Modern, smooth animations
- **Microsoft Entra** - Professional, enterprise-grade
- **Stripe Dashboard** - Polished, attention to detail
- **Datadog** - Data-rich but not overwhelming

### Visual Style

**Color System:**
```css
Background:      #0B0F19 (Deep dark blue)
Sidebar:         #111827 (Slightly lighter)
Card:            #171F2E (Card backgrounds)
Border:          #2A3447 (Subtle borders)
Primary:         #4F8CFF (Blue - CTAs, active states)
Success:         #22C55E (Green - positive actions)
Warning:         #F59E0B (Amber - caution)
Danger:          #EF4444 (Red - errors, critical)
Text Primary:    #FFFFFF (Main text)
Text Secondary:  #94A3B8 (Muted text)
```

**Typography:**
- Font: **Inter** (Google Fonts)
- Large headings (3xl, 2xl)
- Generous spacing (mb-8, gap-6)
- Font weights: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

**Spacing:**
- Consistent padding: p-6, p-8
- Gaps: gap-4, gap-6
- Margins: mb-6, mb-8

**Borders:**
- Rounded corners: 14px default (rounded-lg in Tailwind, but customized)
- Subtle borders: 1px solid #2A3447

**Shadows:**
- Soft shadow: `0 4px 24px rgba(0, 0, 0, 0.25)`
- Glow effect: `0 0 24px rgba(79, 140, 255, 0.15)` (for primary elements)
- Card hover: `0 8px 32px rgba(0, 0, 0, 0.35)`

**Animations:**
- Framer Motion for all animations
- Smooth transitions (duration 200-300ms)
- Hover states: slight scale (1.02), translate Y (-4px)
- Tap feedback: scale (0.98)
- Stagger animations for lists (delay: index * 0.1)

---

## Component Architecture

### Folder Structure
```
components/
├── layout/          # Page structure
│   ├── sidebar.tsx
│   ├── navbar.tsx
│   ├── page-header.tsx
│   └── dashboard-layout.tsx
├── ui/              # Base components
│   ├── button.tsx
│   ├── badge.tsx
│   ├── input.tsx
│   ├── modal.tsx
│   ├── drawer.tsx
│   ├── tabs.tsx
│   ├── table.tsx
│   ├── loading-skeleton.tsx
│   └── empty-state.tsx
├── cards/           # Card components
│   ├── kpi-card.tsx
│   └── info-card.tsx
├── charts/          # Data visualizations
│   ├── trust-gauge.tsx
│   ├── auth-trend-chart.tsx
│   ├── trust-distribution-chart.tsx
│   └── recent-events-timeline.tsx
├── forms/           # Form components
├── tables/          # Complex tables
├── dialogs/         # Modals, confirmations
└── [feature]/       # Feature-specific components
    ├── trust/
    ├── authorization/
    ├── audit/
    ├── users/
    ├── analytics/
    ├── sdk/
    └── settings/
```

### Component Design Principles

#### 1. Reusability First
- Every component is built to be reused
- Props-driven configuration
- No hardcoded data inside components
- Example: `<KPICard>` accepts title, value, icon, trend as props

#### 2. TypeScript Interfaces
- Every component has typed props
- Shared types in `/types/index.ts`
- No `any` types (except edge cases)

#### 3. Composition Over Configuration
```tsx
// Bad: Too many props
<Card showHeader showFooter headerText="Title" />

// Good: Composition
<Card>
  <CardHeader>Title</CardHeader>
  <CardContent>...</CardContent>
</Card>
```

#### 4. Consistent Naming
- Component files: `kebab-case.tsx`
- Components: `PascalCase`
- Props: `camelCase`
- CSS classes: Tailwind utilities

#### 5. Animation Patterns
```tsx
// List items
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: index * 0.1 }}

// Hover effects
whileHover={{ y: -4, scale: 1.02 }}
whileTap={{ scale: 0.98 }}
```

#### 6. State Management
- React hooks (useState, useEffect)
- No global state library yet (can add Zustand/Jotai later)
- Props drilling for now (shallow component trees)

#### 7. Loading States
- Every component has a skeleton loader
- `<CardSkeleton />`, `<TableSkeleton />`
- Shimmer animation with `animate-pulse`

#### 8. Empty States
- `<EmptyState>` component with icon, title, description, action
- Used in all tables and lists
- Encourages user action

#### 9. Error Handling
- Form errors shown inline
- Toast notifications (to be added)
- Error boundaries (to be added)

#### 10. Responsive Design
- Mobile-first with Tailwind breakpoints
- `sm:`, `md:`, `lg:`, `xl:`
- Grid layouts: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

---

## Development Guidelines

### Code Style

**Example Component:**
```tsx
"use client";  // Always at top for client components

import { motion } from 'framer-motion';
import { Icon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComponentProps {
  title: string;
  value: number;
  onClick?: () => void;
  className?: string;
}

export default function Component({
  title,
  value,
  onClick,
  className,
}: ComponentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className={cn(
        "bg-card border border-border rounded p-6",
        onClick && "cursor-pointer hover:border-primary/50",
        className
      )}
    >
      {/* Component content */}
    </motion.div>
  );
}
```

### Data Flow

**1. Mock Data (Current):**
- `/lib/mock-data.ts` - All dummy data
- Imported into pages
- Realistic enterprise data

**2. Future (Backend Integration):**
- Replace mock data with API calls
- Use React Query/SWR for data fetching
- Keep component structure unchanged

### Quality Standards

✅ **Every component must have:**
- Hover states
- Loading states
- Empty states
- Error states
- Animations
- TypeScript types
- Responsive design

✅ **Every page must have:**
- DashboardLayout wrapper
- PageHeader with breadcrumbs
- Smooth animations
- Interactive elements
- Consistent spacing

✅ **No generic admin templates:**
- Custom-designed every component
- Premium feel
- Production-ready
- Demo-worthy

---

## Quick Start

### Running the Development Server
```bash
cd /Users/bhoomi/Desktop/ReLoop/frontend
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Building for Production
```bash
npm run build
npm start
```

### Project Structure
```
frontend/
├── app/              # Next.js pages
│   ├── page.tsx      # Login page (/)
│   ├── dashboard/    # Dashboard page
│   ├── trust-policy/ # Trust Policy Studio
│   ├── access-center/
│   ├── users/
│   ├── audit/
│   ├── analytics/
│   ├── sdk/
│   └── settings/
├── components/       # React components
├── lib/             # Utilities and mock data
├── types/           # TypeScript types
├── public/          # Static assets
└── styles/          # Global styles
```

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Charts:** Recharts
- **Tables:** TanStack Table
- **Forms:** React Hook Form + Zod

---

## Contributing

When adding new features:
1. Create reusable components in `/components`
2. Add TypeScript types to `/types/index.ts`
3. Use mock data from `/lib/mock-data.ts`
4. Follow the design system and animation patterns
5. Test responsiveness on mobile/tablet/desktop
6. Ensure all interactive states are implemented

---

**Last Updated:** July 18, 2026
**Version:** 1.0.0
**Status:** In Development
