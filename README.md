# IronPulse Fitness — 24/7 AI Gym Receptionist & Booking Assistant

An interactive, mobile-responsive **AI Gym Concierge & Owner Dashboard** built with HTML5, Tailwind CSS, and vanilla JavaScript. Designed for fitness studios and gyms to answer membership inquiries 24/7 (in English, Telugu, and Tenglish), qualify leads, and automatically capture trial passes, personal training assessments, and class bookings.

---

## Features

- **24/7 AI Gym Concierge Chat**
  - Answers questions about gym timings, membership tiers, personal training, and group classes (HIIT, Zumba, CrossFit).
  - Supports **English, Telugu (`తెలుగు`), and Romanized Telugu (Tenglish)**.
  - Collects the 4 required booking fields (**Name, 10-digit Phone, Program/Pass Type, Preferred Slot**) and renders an instant **Pass / Session Confirmed** card.
- **Dual AI Mode (Works Out of the Box)**
  - **Smart Demo Mode (Default):** Built-in conversational booking engine so anyone can test the full booking flow immediately without an API key.
  - **Live Gemini AI Mode:** Paste your Google Gemini API key in **Customize Gym** to connect directly to `gemini-2.5-flash`, `gemini-3-flash-preview`, or `gemini-2.0-flash` with exponential backoff retries.
- **Real-Time Gym Owner Dashboard**
  - **Live KPIs:** Total Bookings, After-Hours Leads, Checked-In Count, and Estimated Monthly Pipeline Value (`₹`).
  - **Lead Management:** Search by member/phone/program, filter by status (`All`, `Confirmed`, `Checked-In`, `Cancelled`), cycle check-in status, delete entries, and **Export CSV**.
  - **Browser Persistence:** Automatically saves gym profile, bookings, and chat history in `localStorage`.
- **White-Label Live Customizer**
  - Customize Gym Name, Head Coach, Location, Day Pass/Trial Fee (supports `₹0` free trials), Timings, and Plans/Pricing in real time.

---

## Project Structure

```text
ai-booking-assistant/
├── index.html   # Main application layout & customize modal template
├── styles.css   # Custom animations, scrollbars, and chat background styling
├── app.js       # State management, Gemini API client, Smart Demo engine & dashboard logic
└── README.md    # Project documentation
```

---

## Quick Start

1. Open `index.html` directly in any modern browser, or serve the folder locally:
   ```bash
   npx serve .
   ```
2. Try the quick prompt chips in **Member Chat** (e.g., *"Book free trial tomorrow 7 AM"*) and watch the **Gym Owner Dashboard** update live.
3. *(Optional)* Click **Customize Gym** (or the **Smart Demo Mode** badge) to enter your own gym details or paste a Gemini API key from [Google AI Studio](https://aistudio.google.com/).

---

## Deploying to GitHub Pages

1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to your `main` branch (remove the old `index.html.html` file if present).
2. Go to **Repository Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch** → `main` / `/ (root)` and click **Save**.
4. Your live demo will be available at `https://<username>.github.io/ai-booking-assistant/`.

> **Security Note:** Never hardcode your Gemini API key into committed source files. Keep it blank in the repo and enter it via the UI (which stores it only in your local browser's `localStorage`) or use a backend proxy for production deployments.
