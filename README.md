# Coaching Institute Demo Website

A premium, colourful, mobile-friendly demo website for coaching institute owners. Built with **plain HTML, CSS and JavaScript only** — no backend, no frameworks, no build step.

## Live Demo

https://erenyeager94.github.io/college-coaching-website/

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All public pages, student portal, admin panel and modals |
| `style.css` | Complete responsive styling, colourful theme variables and print styles |
| `data.js` | All dummy data (courses, batches, teachers, tests, materials, timetable, services, toppers, reviews, students, accounts, notes, notices, MCQ questions) |
| `admin/index.html` | Standalone Admin Access page (login, one-click demo, customize, reset) |
| `script.js` | localStorage storage, auth, validation, panels, MCQ timer, WhatsApp reminders, customization |
| `assets/` | Self-contained SVG illustrations and avatars (no external image links) |

## How to run locally

Open `index.html` in any modern browser. Double-click is enough — no server needed.

## What you can demo

- **Rich landing page:** hero, stats, "why choose us" features, toppers, batches (timing, start date, fees, duration, seats left), teacher cards, course highlights, campus/facility gallery, full coaching-center services, admission steps, reviews, latest notices, FAQ and a CTA.
- **Public pages:** Courses & Batches (fees, duration, batch timing, syllabus with images, batch list, teachers), Admission form with validation and demo-class booking, Contact (WhatsApp, call, map placeholder, quick enquiry).
- **Student Portal (login/signup):** create a student account or use one-click demo login. See My Progress (attendance, marks chart, fees status, timetable), study material (notes, previous year papers, recorded lectures), notices, Test Series with a timed MCQ mock test (instant score, rank list, review), and a fee receipt you can save as PDF via Print.
- **Admin page (separate file `admin/index.html`):** the user site has no Admin option in the menu. Admin entry lives on its own page with an admin login form, One-Click Admin Demo, Customize Demo and Reset Demo Data. Demo admin credentials: `admin` / `admin123`. Opening `#admin` while logged out (or clicking footer "Admin Demo") redirects here; logging out from the panel returns here.
- **Admin Demo (one click):** dashboard totals + charts; manage students (edit, record payments, WhatsApp reminders, mark today's attendance), courses, **batches, teachers and tests (add/edit/delete)**; admission/enquiry entries with status updates; post notices (appear on Home and Student Portal); fee report export/print.
- **Customize Demo:** change coaching name, tagline, logo, theme colour, phone, WhatsApp number, address and hours. The whole website updates instantly.
- **Reset Demo:** restore all original dummy data.

## Data & privacy

Every change is saved in your browser's `localStorage` under keys starting with `apex_demo_v1_`. All names, numbers, reviews and results are dummy data. Nothing is sent to any server.

To refresh the dummy data by hand, use the **Reset Demo** button, or clear site data in your browser.

## Demo student login

- Mobile: `9876543210`
- Password: `demo1234`

(You can also click "One-Click Demo Student Login" in the login popup.)

## Demo admin login

Open **`admin/index.html`** in the browser (live: `…/college-coaching-website/admin/`):

- Admin ID: `admin`
- Password: `admin123`

(There is also a "One-Click Admin Demo" button on that page.)
