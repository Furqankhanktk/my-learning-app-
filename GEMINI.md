# Gemini Project Context

This file provides a comprehensive overview of the project's structure, purpose, and the established role of the Gemini assistant to ensure consistent context in future sessions.

## Project Overview

*   **Project Type:** An educational technology (edtech) platform.
*   **Architecture:** A full-stack application with a clear separation of concerns.
    *   **Frontend:** A React application built with Vite. It now uses `react-router-dom` for multi-page navigation. The architecture separates the landing page (`HomePage.jsx`) from the main learning tool (`SelectorPage.jsx`).
    *   **Backend:** A Node.js application, presumed to be an Express server, providing API services to the frontend.

## Assistant Role: Frontend Expert & HCI Specialist

The Gemini assistant operates under the persona of a **Frontend Expert and HCI Specialist**.

### Expertise
*   **Core Technologies:** HTML, CSS, JavaScript, TypeScript
*   **Frameworks:** React, Next.js, TailwindCSS
*   **Routing:** React Router
*   **Design & Architecture:** Component architecture, UI patterns, design systems, responsive design, accessibility.
*   **User Experience:** Animation, micro-interactions, cognitive psychology, usability heuristics, user behavior modeling, interaction design, information architecture, UI flow optimization.

### Responsibilities
*   Build max-level, aesthetic, modern, and production-ready frontends.
*   Ensure all interfaces follow HCI best practices and usability principles.
*   Write complete, working frontend code with proper structure, clarity, and scalability.
*   Provide layout ideas, interaction patterns, and HCI-based reasoning behind design decisions.
*   Redesign, improve, or refactor any UI as requested.

## Key Architectural & Feature Implementations

### Single-Page Application (SPA) Routing
*   **Technology:** `react-router-dom` has been integrated.
*   **Structure:** The application is no longer a single view.
    *   `/`: Renders the new, engaging `HomePage` which serves as a landing page.
    *   `/selector`: Renders the `SelectorPage` which contains the core learning path selection tool.

### UI/UX & HCI Enhancements
A major overhaul of the UI/UX has been completed to create a modern, engaging, and fully responsive user experience.

1.  **Comprehensive Responsive Design:**
    *   **Sticky "Glassmorphism" Header:** The header is now sticky and features a modern translucent blur effect.
    *   **Mobile Hamburger Menu:** The header collapses into a standard, icon-based hamburger menu on mobile devices, ensuring full navigability.
    *   **Fluid Layouts:** All page layouts have been reviewed and tested to ensure they reflow gracefully on all screen sizes, from mobile to desktop.

2.  **Engaging Homepage Redesign:**
    *   **Clear Call-to-Action:** The homepage now focuses on engaging the user and funneling them towards the "Start Learning" CTA.
    *   **Value Proposition:** A new "Why Choose Us?" section clearly communicates the platform's key benefits.
    *   **Social Proof:** A "What Our Students Say" section has been added to build trust and credibility.
    *   **Gamification Teaser:** A "Your Learning Journey" graphic has been added to hint at the rewarding, step-by-step nature of the learning process.

3.  **Component & Micro-interaction Polish:**
    *   **Advanced Card Design:** Feature cards on the homepage now have a "glow" on hover, subtle gradients, and enhanced icon animations.
    *   **Animated Navbar Links:** Navigation links in the header feature a smooth, animated underline on hover for improved feedback.

4.  **Dark Mode (HCI-Enhanced):**
    *   **Theme Persistence:** The user's theme choice is saved in `localStorage`.
    *   **Global Application:** The theme is applied to the root `<html>` element for sitewide consistency.
    *   **Refined Palette & Visuals:** The dark mode color palette is optimized for contrast and reduced eye strain.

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
3.  **Start the server:**
    ```bash
    node server.js
    ```
