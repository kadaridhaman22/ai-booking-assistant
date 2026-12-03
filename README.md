# Tiger Fitness — 24/7 AI Gym Reception, Beginner Training & Leads CRM

![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.0-brightgreen?logo=springboot)
![Database](https://img.shields.io/badge/Database-H2%20SQL-blue)
![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-a3e635)

A full-stack **Java 17 + Spring Boot 3.5 + H2 SQL** gym reception and lead-management application built for **Tiger Fitness** (Owner: **Dhaman**). It combines a bilingual (`EN` / `తెలుగు`) 24/7 AI Gym Receptionist, a **Built-In 4-Day Beginner Training & Body Fat % Zone Guide**, and a real-time **Owner Leads Dashboard**—while remaining 100% compatible with **GitHub Pages** for instant mobile demos.

> **Live Demo (No Setup Required):** https://kadaridhaman22.github.io/ai-booking-assistant/

---

## Key Features

- **Bilingual 24/7 AI Receptionist (`EN` & `తెలుగు`)**
  - Built-in **EN / తెలుగు** switcher that translates greetings, quick-action chips, FAQs, and booking prompts.
  - Answers inquiries on membership pricing (`Monthly ₹1,500`, `Quarterly ₹4,000`, `Half-Yearly ₹7,500`, `Annual ₹12,000`, Personal Training add-ons), gym timings (`Mon–Sat 5:30 AM – 10:00 PM`, `Sun 7:00 AM – 2:00 PM`), and facilities (Strength & Free Weights, Cardio Zone, CrossFit/Functional Area, **Free Body Fat % & BCA Scan**, Certified Trainers, Lockers & Shower).
  - Automated **6-field booking flow** collecting **Full Name**, **10-digit Phone**, **Visit Type** (`Free Trial Pass` / `Personal Training Demo` / `Gym Tour & Membership`), **Fitness Goal**, **Body Fat %** (or `Free BCA Scan`), and **Date & Time Slot**, displaying a **Booking Confirmed** card in chat.
- **Built-In Beginner Training & Body Fat % Guide**
  - Ready-to-use **4-Day Foundation Split** (Day 1 Upper Push, Day 2 Upper Pull, Day 3 Lower & Core, Day 4 Conditioning & Mobility) with sets, reps, rest intervals, and durations in both English and Telugu.
  - Interactive **Body Fat % Zone Recommender** (`Under 15%`, `15–22%`, `22%+`) with tailored workout/cardio guidance and recommended plans.
- **Real-Time Owner Leads Dashboard**
  - Summary KPI cards: **Total Leads**, **Free Trials Booked**, **PT Inquiries**, and **Confirmed Visits**.
  - Lead cards display Name, Phone, Visit Type, Fitness Goal, Body Fat % (`Fat %`), and Slot, with one-tap **`New` / `Confirmed` / `Joined`** status controls, search, status filters, and **Export CSV**.
- **Locked Studio Identity & Classic Textured Design**
  - Studio branding (**Tiger Fitness** / **Owner: Dhaman**), location, timings, and plans are read-only so shared demo links cannot be altered by visitors.
  - Classic warm alabaster textured UI with deep charcoal & forest-emerald accents, mobile tabs (`AI Reception`, `Leads`, `Training`), and optional `GEMINI_API_KEY` server environment support.

---

## Dual-Mode Architecture

This repository supports **two seamless runtime modes** from a single codebase:

1. **Java Full-Stack Mode (`http://localhost:8080/`)**
   - Run with Maven (`mvn spring-boot:run`). The frontend automatically detects `GET /api/health` and persists all leads and studio settings in a file-backed **H2 SQL database** (`./data/tigerfitness`).
2. **GitHub Pages Static Demo Mode (`https://kadaridhaman22.github.io/ai-booking-assistant/`)**
   - Root files (`index.html`, `styles.css`, `app.js`) serve directly on GitHub Pages. When no Java backend is present, the app gracefully switches to Client Demo Mode with `localStorage` persistence so gym pitches work anywhere without a server.

---

## Project Structure

```text
ai-booking-assistant/
├── pom.xml                                  # Maven build config (Java 17, Spring Boot 3.5, JPA, H2)
├── index.html                               # Root frontend entry (for GitHub Pages)
├── styles.css                               # Custom dark slate / neon lime styling & animations
├── app.js                                   # Dual-mode client (Java REST API + static demo fallback)
├── README.md                                # Project documentation
└── src/
    ├── main/
    │   ├── java/com/tigerfitness/
    │   │   ├── TigerFitnessApplication.java         # Spring Boot entry point
    │   │   ├── controller/ApiController.java        # REST endpoints (/api/*)
    │   │   ├── model/
    │   │   │   ├── GymProfile.java                  # JPA entity for studio details & pricing
    │   │   │   └── Lead.java                        # JPA entity for leads, Body Fat % & status
    │   │   ├── repository/
    │   │   │   ├── GymProfileRepository.java        # Spring Data JPA repository
    │   │   │   └── LeadRepository.java              # Spring Data JPA repository
    │   │   └── service/
    │   │       ├── BeginnerTrainingService.java     # 4-Day Beginner Split & Body Fat % guide
    │   │       ├── ChatConciergeService.java        # AI chat handler, Gemini proxy & lead capture
    │   │       └── DataSeeder.java                  # Initial seed data & demo reset service
    │   └── resources/
    │       ├── application.properties               # H2 SQL & server configuration
    │       └── static/                              # Frontend bundle served by Spring Boot
    └── test/
        └── java/com/tigerfitness/
            └── TigerFitnessApplicationTests.java    # JUnit 5 & MockMvc integration tests
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health & status check |
| `GET` | `/api/gym` | Fetch locked studio profile & pricing (read-only) |
| `GET` / `POST` | `/api/leads` | List all leads or create a new lead |
| `GET` | `/api/leads/stats` | Real-time KPI summary counts |
| `PATCH` | `/api/leads/{id}/status` | Update lead status (`New`, `Confirmed`, `Joined`) |
| `DELETE` | `/api/leads/{id}` | Remove a lead |
| `GET` | `/api/training/beginner?lang=en\|te` | Fetch 4-Day Beginner Program & Body Fat % zones |
| `POST` | `/api/chat` | Send chat message & auto-save confirmed bookings |
| `POST` | `/api/demo/reset` | Restore default Tiger Fitness demo data |

---

## Run Locally (Java 17 + Maven)

```bash
# 1. Run JUnit 5 & MockMvc integration tests
mvn test

# 2. Start the Spring Boot + H2 SQL server
mvn spring-boot:run
```

- **App URL:** http://localhost:8080/
- **H2 Database Console:** http://localhost:8080/h2-console *(JDBC URL: `jdbc:h2:file:./data/tigerfitness`, Username: `sa`, blank password)*
