Create a modern, production-ready web application called "HALLEYX-DASHBOARD".
---
video link : https://drive.google.com/drive/folders/1Xbj6HTWsfYf_vOkQ2xMG1kF54vVGQnFv?usp=sharing
---
hosting link : https://halleyxdashboard.netlify.app/
---


### 🎯 Core Requirements

1. Build a responsive dashboard system where users can:
   - Add, remove, resize, and rearrange widgets
   - Save and load dashboard layouts
   - Interact with real-time or dynamic data

2. The UI must be clean, minimal, and professional with a strong focus on usability and UX best practices.

---

### 🧩 Features

- Custom Widgets:
  - KPI Cards (Total Sales, Users, Revenue, etc.)
  - Bar Charts
  - Line Charts
  - Pie Charts
  - Area Charts
  - Scatter Plots
  - Data Tables

- Drag and Drop:
  - Implement smooth drag-and-drop functionality
  - Grid-based layout system (like admin dashboards)

- Real-time Data:
  - Simulated or API-based dynamic data updates
  - Filtering and sorting for tables

- Responsive Design:
  - Desktop-first design
  - Tablet optimization
  - Mobile compact layout

- Dashboard Controls:
  - Add Widget button
  - Edit Widget settings (title, data source, type)
  - Delete widget
  - Resize widgets

---

### 🎨 UI/UX Requirements

- Use a modern design system with:
  - Soft shadows
  - Rounded corners (2xl)
  - Clean typography
  - Proper spacing

- Layout:
  - Sidebar navigation (Dashboard, Analytics, Settings)
  - Top navbar (User profile, notifications)
  - Main dashboard grid area

- Provide:
  - Empty state UI ("No widgets yet")
  - Loading skeletons
  - Error states

---

### ⚙️ Tech Stack

- React (with functional components)
- TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- ShadCN UI (components)
- Recharts (charts)
- Zustand (state management)
- React Router (routing)

---

### 📁 Folder Structure

Organize the project as:

src/
- components/
  - dashboard/
  - layout/
  - ui/
- pages/
- store/
- hooks/
- lib/
- data/
- types/
- test/

---

### 🔐 Authentication (Optional but recommended)

- Simple login system
- Store user dashboard layouts
- Profile edit feature

---

### 🧠 State Management

Use Zustand to:
- Manage widgets
- Store layout configuration
- Handle user interactions

---

### 🔗 Backend Integration (Optional)

- Use MongoDB or Firebase
- Store:
  - User dashboards
  - Widget configurations
  - Data sources

- Create APIs:
  - GET dashboard
  - POST widget
  - UPDATE widget
  - DELETE widget

---

### 📊 Data Handling

- Use mock data initially
- Structure data clearly for charts
- Enable filtering and sorting in tables

---

### 🚀 Deployment

- Build using:
  npm run build

- Deploy on:
  - Vercel / Netlify / Hostinger

---

### 📦 Deliverables

- Fully working dashboard UI
- Responsive design for all devices
- Clean and modular code
- Reusable components
- Proper folder structure

---

### 🎯 Expected Outcome

A scalable, clean, and user-friendly dashboard builder that demonstrates strong skills in:
- UI/UX design
- Frontend architecture
- State management
- Data visualization

---

Ensure the code is clean, modular, reusable, and follows best practices.
Focus on performance, accessibility, and user experience.
