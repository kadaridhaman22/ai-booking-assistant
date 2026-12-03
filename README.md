# Tiger Fitness — Java Full-Stack AI Gym Reception, Beginner Training & Leads CRM

A full-stack **Java 17 + Spring Boot 3.5 + H2 SQL Database** web application for **Tiger Fitness** (Owner: **Dhaman**), featuring a bilingual (`EN` / `తెలుగు`) 24/7 AI Gym Receptionist, a **Built-In 4-Day Beginner Training & Body Fat % Zone Guide**, and a real-time **Owner Leads Dashboard**—while remaining 100% compatible with **GitHub Pages** static hosting.

---

## Architecture

- **Backend (`src/main/java/com/tigerfitness`):**
  - **Spring Boot 3.5.0 (Java 17)** REST API (`/api/health`, `/api/gym`, `/api/leads`, `/api/leads/stats`, `/api/training/beginner`, `/api/chat`, `/api/demo/reset`)
  - **Spring Data JPA + File-Backed H2 SQL Database** (`./data/tigerfitness`) with Web Console (`/h2-console`)
  - **Server-Side AI Concierge & Gemini Proxy (`ChatConciergeService`):** Automatically captures 6 booking fields (**Full Name, Phone, Visit Type, Fitness Goal, Body Fat %, Date/Time Slot**) and persists leads into H2 SQL.
  - **Built-In Beginner Training Service (`BeginnerTrainingService`):** Serves the 4-Day Beginner Foundation workout split and Body Fat % zone recommendations (`Under 15%`, `15–22%`, `22%+`) in English and Telugu.
- **Frontend (`index.html`, `styles.css`, `app.js` + `src/main/resources/static/`):**
  - High-contrast dark slate UI with neon lime & vibrant orange accents, mobile tab switcher (`AI Chat`, `Leads`, `Training`, `Setup`), and CSV export.
  - **Dual-Mode Auto-Detection:** Connects automatically to the Java Spring Boot + H2 REST APIs when run via Maven (`http://localhost:8080/`), and gracefully switches to Client Demo Mode (`localStorage`) when opened on GitHub Pages.

---

## Run Locally (Java Full-Stack)

Requires **Java 17+** and **Maven**:

```bash
# Run automated JUnit 5 & MockMvc tests
mvn test

# Start the Spring Boot + H2 Full-Stack server on http://localhost:8080
mvn spring-boot:run
```

Then open **http://localhost:8080/** in your browser (H2 Console available at `http://localhost:8080/h2-console`).

---

## Live Static Demo (GitHub Pages)

- **Live URL:** https://kadaridhaman22.github.io/ai-booking-assistant/
- Hosted directly from the root `main` branch (`index.html`, `styles.css`, `app.js`) with relative asset paths so pitches work anytime on mobile without running a backend server.
