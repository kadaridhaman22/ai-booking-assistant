# Tiger Fitness — 24/7 AI Gym Reception & Booking Assistant

A sleek, mobile-first **24/7 AI Gym Receptionist & Owner Leads Dashboard** built for **Tiger Fitness** (Owner: **Dhaman**) with HTML5, Tailwind CSS, and vanilla JavaScript. Fully compatible with **GitHub Pages** and zero-backend demos via `localStorage`.

---

## Key Features

- **High-Contrast Athletic Theme**
  - Dark slate/charcoal surfaces with crisp white typography and energetic **neon lime** & **vibrant orange** accents.
  - Mobile-first segmented tabs (`AI Reception`, `Owner Leads`, `Customize`) and responsive desktop split-screen layout.
- **Bilingual AI Gym Receptionist (`EN` & `తెలుగు`)**
  - Built-in **EN / తెలుగు language switcher** that translates greetings, quick-reply chips, FAQs, and booking prompts.
  - Gym-specific quick actions:
    - **Book a Free Trial**
    - **Personal Training Intro**
    - **Membership Plans & Pricing** (`Monthly ₹1,500`, `Quarterly ₹4,000`, `Half-Yearly ₹7,500`, `Annual ₹12,000`, plus Personal Training add-ons)
    - **Gym Timings & Facilities** (`5:30 AM – 10:00 PM` Mon–Sat, `7:00 AM – 2:00 PM` Sun; Strength & Free Weights, Cardio Zone, CrossFit/Functional Area, Free Body Fat % & BCA Scan, Certified Trainers, Lockers & Shower)
  - Automated booking flow collecting **Full Name**, **Phone Number**, **Visit Type** (`Free Trial Pass` / `Personal Training Demo` / `Gym Tour & Membership`), **Fitness Goal** (`Weight Loss` / `Muscle Gain` / `General Fitness` / `Strength`), **Body Fat %** (or `Free BCA Scan`), and **Preferred Date & Time Slot** (Morning / Evening), rendering a live **Booking Confirmed** card in chat.
- **Dual AI Mode**
  - **Smart Demo Mode (Default):** Runs locally out of the box with no API key required.
  - **Gemini Live Mode:** Optional Gemini API key input (stored locally in your browser's `localStorage`) supporting `gemini-2.5-flash`, `gemini-3-flash-preview`, and `gemini-2.0-flash`.
- **Live Owner Leads Dashboard (Owner: Dhaman)**
  - Real-time stat cards: **Total Leads**, **Free Trials Booked**, **PT Inquiries**, and **Confirmed Visits**.
  - Lead cards showing **Name, Phone, Visit Type, Fitness Goal, Body Fat %, Date/Time** with one-tap **`New` / `Confirmed` / `Joined`** status controls, search, status filters, and **CSV export**.

---

## Project Structure

```text
ai-booking-assistant/
├── index.html   # Responsive app shell, bilingual chat UI, owner dashboard & customize modal
├── styles.css   # Custom scrollbars, typing bounce animation & carbon-dot chat background
├── app.js       # Bilingual Smart Demo engine, Gemini client, booking flow & dashboard sync
└── README.md    # Documentation & GitHub Pages setup
```

---

## Quick Start & GitHub Pages

1. Open `index.html` in any modern browser, or visit your GitHub Pages URL (`https://<username>.github.io/ai-booking-assistant/`).
2. All relative asset paths (`./styles.css`, `./app.js`) work cleanly on GitHub Pages without a build step.
3. To host on GitHub Pages: **Repository Settings → Pages → Deploy from a branch → `main` / `/ (root)` → Save**.
