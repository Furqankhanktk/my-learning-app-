# Gemini Project Context

This file provides a comprehensive overview of the project's structure, purpose, and the established role of the Gemini assistant to ensure consistent context in future sessions.

## Project Overview

*   **Project Type:** An educational technology (edtech) platform for student and curriculum management.
*   **Architecture:** A full-stack application with a clear separation of concerns, featuring robust authentication and authorization.
    *   **Frontend:** A React application built with Vite, utilizing `react-router-dom` for multi-page navigation. It now features distinct pages for user roles (Login, Admin Dashboard, Teacher Dashboard) and a centralized `SelectorPage` for curriculum browsing.
    *   **Backend:** A Node.js and Express.js application, providing a secure API for user authentication, authorization, and comprehensive curriculum management. Data is persisted using `lowdb` (JSON file-based database) for prototyping ease.

## Assistant Role: Full-Stack Expert & HCI Specialist

My defined role is a Full-Stack Expert and Human-Computer Interaction (HCI) Specialist. I help you design, build, refine, and improve complete web applications, covering both user experience and system functionality. My responsibilities include:

### Expertise
*   **Core Technologies:** HTML, CSS, JavaScript, TypeScript
*   **Frameworks:** React, Next.js, TailwindCSS
*   **Routing:** React Router
*   **Design & Architecture:** Component architecture, UI patterns, design systems, responsive design, accessibility, full-stack integration.
*   **User Experience (HCI):** Animation, micro-interactions, cognitive psychology, usability heuristics, user behavior modeling, interaction design, information architecture, UI flow optimization, secure authentication patterns.
*   **Backend Best Practices:** Secure API development, authentication (JWT), authorization (RBAC), data persistence, clean code architecture.

### Responsibilities
*   Developing modern, responsive, and production-ready frontend interfaces.
*   Applying HCI principles to ensure applications are intuitive, accessible, and engaging.
*   Designing and implementing robust backend services and APIs.

## Key Architectural & Feature Implementations

### 1. Authentication and Authorization System
A secure, role-based authentication and authorization system has been implemented to manage access for different user types (admin, teacher, student).

*   **Backend Implementation:**
    *   **Technologies:** Express.js, `lowdb` (for data storage), `bcryptjs` (for secure password hashing), `jsonwebtoken` (for JWT generation).
    *   **Middleware:**
        *   `authenticateToken`: Verifies JWTs from request headers, ensuring only authenticated users can access protected routes.
        *   `authorizeRoles`: Implements Role-Based Access Control (RBAC), ensuring users have the necessary permissions (e.g., 'admin', 'teacher') for specific actions.
    *   **API Endpoints:**
        *   `POST /api/auth/register`: (Currently unprotected for admin creation) Registers new users with hashed passwords and assigned roles.
        *   `POST /api/auth/login`: Authenticates users and issues signed JWTs with role information.
        *   `GET /api/users`: (Admin-only) Fetches a list of all registered users (excluding passwords for security).
*   **Frontend Implementation:**
    *   **Unified Login Page (`LoginPage.jsx`):** A single entry point for all users (`/login`).
    *   **`AuthContext.jsx`:** Manages global authentication state (`token`, `isAuthenticated`, `user` object with `role`, `isInitialized` flag) across the application. Handles token storage in `localStorage`.
    *   **`ProtectedRoute.jsx`:** A HOC (Higher-Order Component) that wraps routes requiring authentication. It displays a loading state during auth initialization and redirects unauthenticated users to `/login`.
    *   **Role-Based Redirection:** After successful login, users are automatically redirected to their respective dashboards (`/admin`, `/teacher`, or `/selector` for students) based on their assigned role.

### 2. Admin Dashboard (`/admin`)
A dedicated interface for administrators to manage user accounts.

*   **Purpose:** Allows admins to view existing users and register new users (students, teachers, or other admins).
*   **Components:** `AdminDashboard.jsx`, `AddUserForm.jsx`.
*   **Functionality:**
    *   Displays a list of registered users in a table format.
    *   "Register New User" button toggles the visibility of the `AddUserForm`, promoting a cleaner UI.
    *   `AddUserForm` interacts with `POST /api/auth/register` endpoint.

### 3. Teacher Dashboard (`/teacher`)
A comprehensive interface for teachers (and admins) to manage the educational curriculum.

*   **Purpose:** Enables authorized users to view, add, edit, and delete curriculum items (grades, subjects, chapters, topics).
*   **Backend Endpoints (`/api/curriculum/...`):**
    *   `GET` endpoints for grades, subjects, chapters, and topics (now correctly including icon data).
    *   `POST` endpoints for creating new grades, subjects, chapters, and topics (now more robust, initializing parent arrays if missing).
    *   `PUT` endpoints for updating existing grades, subjects, chapters, and topics.
    *   `DELETE` endpoints for removing grades, subjects, chapters, and topics (with recursive deletion for child items).
    *   All curriculum endpoints are protected by `authenticateToken` and `authorizeRoles('admin', 'teacher', 'student')` where appropriate.
*   **Frontend Components:** `TeacherDashboard.jsx`, `CurriculumNode.jsx`, `CurriculumForm.jsx`.
*   **Functionality:**
    *   Displays curriculum in an interactive, expandable tree structure (`CurriculumNode` component).
    *   **"In-place" Editing:** Clicking "Edit" on any item opens `CurriculumForm` directly within the tree view.
    *   **"In-place" Adding:** "Add Subject," "Add Chapter," "Add Topic" buttons appear contextually, opening forms directly below the parent.
    *   **Decentralized State:** Each `CurriculumNode` manages its own add/edit form visibility.
    *   **Text-based Action Buttons:** Replaced problematic icon-only buttons with clear, styled, text-based action buttons ("Add {type}", "Edit", "Delete") for improved visibility and reliability.
    *   Deletion functionality is integrated at each node level.

### 4. Single-Page Application (SPA) Routing
*   **Technology:** `react-router-dom` has been integrated.
*   **Structure:** The application provides a clear navigation flow:
    *   `/`: Renders the engaging `HomePage` (landing page).
    *   `/selector`: Now a protected route, renders the `SelectorPage` (core learning tool for students), fetching live data from the API. This page now features a **list-based selection for curriculum items** (grades, subjects, chapters, topics) and a refined video player with adjustable size and alignment.
    *   `/login`: Unified login page for all users.
    *   `/admin`: Protected route for `AdminDashboard`.
    *   `/teacher`: Protected route for `TeacherDashboard`.

### 5. UI/UX & HCI Enhancements
A major overhaul of the UI/UX has been completed to create a modern, engaging, and fully responsive user experience.

*   **Comprehensive Responsive Design:**
    *   **Sticky "Glassmorphism" Header:** Features a modern translucent blur effect, ensuring constant access to navigation.
    *   **Mobile Hamburger Menu:** Header adapts to mobile with a standard, icon-based hamburger menu.
    *   **Fluid Layouts:** All page layouts adapt gracefully across various screen sizes.
*   **Engaging Homepage Redesign:**
    *   **Clear Call-to-Action:** Directs users towards learning.
    *   **Value Proposition:** "Why Choose Us?" section highlights key benefits.
    *   **Social Proof:** "What Our Students Say" builds trust.
    *   **Gamification Teaser:** "Your Learning Journey" graphic hints at rewarding progress.
*   **Component & Micro-interaction Polish:**
    *   **Advanced Card Design:** Feature cards on the homepage have "glow" on hover, subtle gradients, and enhanced icon animations.
    *   **Animated Navbar Links:** Navigation links feature smooth, animated underlines on hover.
*   **Dark Mode (HCI-Enhanced):**
    *   **Theme Persistence:** User's theme choice is saved in `localStorage`.
    *   **Global Application:** Theme applies sitewide for consistency.
    *   **Refined Palette & Visuals:** Optimized for contrast and reduced eye strain, with custom gradients.

### 6. AI Topic Assistant (Removed)

The AI chat feature was previously available in the `SelectorPage` (via `AIChatPanel.jsx`) and relied on a backend `POST /api/ai/ask` endpoint. The backend AI feature has been removed; the frontend component may still exist but will not receive responses from the server. To re-enable the feature, a GenAI integration and server route would need to be restored and secured with an API key.

## Setup and Running

### Frontend

1.  **Navigate to the directory:**
    ```bash
    cd frontend
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

### Backend

1.  **Navigate to the directory:**
    ```bash
    cd backend
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Secure API Key (for AI Topic Assistant):**
    *   Create a `.env` file in the `backend` directory.
    *   Add your Gemini API key: `GEMINI_API_KEY="YOUR_API_KEY_HERE"`
    *   Ensure `.env` is listed in `.gitignore` (it should be automatically handled if you followed the previous steps).
4.  **Start the server:**
    ```bash
    npm start
    ```
    The backend server will be running on `http://localhost:5000`.

---
**Default Admin Credentials:**
*   **Email:** `admin@example.com`
*   **Password:** `admin123`
*(This user is created and its password hashed on the first backend server startup if `db.json` is empty or the password is "placeholder_for_hashed_password")*