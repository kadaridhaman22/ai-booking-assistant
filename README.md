# Tiger Fitness — Gym Reception and Leads CRM

A gym enquiry and lead-management application with an English/Telugu chat interface, a beginner training guide and a dashboard for tracking enquiries.

**Live demo:** https://kadaridhaman22.github.io/ai-booking-assistant/  
**Backend:** Java 17, Spring Boot and H2

## Features

- English and Telugu chat interface for common gym questions
- Guided enquiry flow that collects contact details, visit type, fitness goal and preferred slot
- Lead dashboard with search, status updates and CSV export
- Beginner four-day training plan and body-fat range guide
- Demo mode with browser storage for GitHub Pages
- Spring Boot API with H2 persistence when run locally

The chat uses a server-side Gemini integration when configured; the static demo can run without a backend.

## Tech stack

- Java 17 and Spring Boot 3.5
- Spring Data JPA and H2
- HTML, CSS and JavaScript
- JUnit 5 and MockMvc

## Run locally

Requirements: JDK 17 and Maven.

```bash
git clone https://github.com/kadaridhaman22/ai-booking-assistant.git
cd ai-booking-assistant
mvn test
mvn spring-boot:run
```

Open `http://localhost:8080`.

For the static demo, open the GitHub Pages link above. The demo stores its sample leads in the browser's `localStorage`; those records are not shared with the backend.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Backend health |
| GET | `/api/gym` | Read gym details |
| GET / POST | `/api/leads` | List or create leads |
| GET | `/api/leads/stats` | Lead summary |
| PATCH | `/api/leads/{id}/status` | Update lead status |
| POST | `/api/chat` | Process a chat message |

