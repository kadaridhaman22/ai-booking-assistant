package com.tigerfitness.service;

import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class BeginnerTrainingService {

  public Map<String, Object> getBeginnerProgram(String lang) {
    boolean isTelugu = "te".equalsIgnoreCase(lang);

    List<Map<String, Object>> days = List.of(
        Map.of(
            "day", isTelugu ? "రోజు 1 • అప్పర్ బాడీ పుష్" : "Day 1 • Upper Body Push",
            "focus", isTelugu ? "ఛాతీ, భుజాలు & ట్రైసెప్స్" : "Chest, Shoulders & Triceps",
            "duration", "45 mins",
            "exercises", List.of(
                Map.of("name", "Incline Push-Ups or Machine Chest Press", "setsReps", "3 × 10–12", "rest", "60s"),
                Map.of("name", "Seated Dumbbell Shoulder Press", "setsReps", "3 × 10", "rest", "60s"),
                Map.of("name", "Cable Tricep Pushdown", "setsReps", "3 × 12", "rest", "45s"),
                Map.of("name", "Brisk Treadmill Walk", "setsReps", "12 mins", "rest", "Cooldown"))),
        Map.of(
            "day", isTelugu ? "రోజు 2 • అప్పర్ బాడీ పుల్" : "Day 2 • Upper Body Pull",
            "focus", isTelugu ? "వీపు & బైసెప్స్" : "Back, Posture & Biceps",
            "duration", "45 mins",
            "exercises", List.of(
                Map.of("name", "Lat Pulldown (Wide Grip)", "setsReps", "3 × 10–12", "rest", "60s"),
                Map.of("name", "Seated Cable Row", "setsReps", "3 × 10–12", "rest", "60s"),
                Map.of("name", "Dumbbell Bicep Curls", "setsReps", "3 × 12", "rest", "45s"),
                Map.of("name", "Elliptical / Stationary Bike", "setsReps", "12 mins", "rest", "Cooldown"))),
        Map.of(
            "day", isTelugu ? "రోజు 3 • లెగ్స్ & కోర్" : "Day 3 • Lower Body & Core",
            "focus", isTelugu ? "కాళ్ళ బలం & కోర్ స్థిరత్వం" : "Legs, Glutes & Core Stability",
            "duration", "45 mins",
            "exercises", List.of(
                Map.of("name", "Bodyweight or Goblet Squat", "setsReps", "3 × 12", "rest", "75s"),
                Map.of("name", "Leg Press Machine", "setsReps", "3 × 12", "rest", "60s"),
                Map.of("name", "Lying Leg Curl", "setsReps", "3 × 12", "rest", "60s"),
                Map.of("name", "Forearm Plank Hold", "setsReps", "3 × 30s", "rest", "45s"))),
        Map.of(
            "day", isTelugu ? "రోజు 4 • ఫ్యాట్ బర్న్ & కండిషనింగ్" : "Day 4 • Conditioning & Mobility",
            "focus", isTelugu ? "కొవ్వు తగ్గింపు & స్టామినా" : "Fat Burn, Stamina & Mobility",
            "duration", "40 mins",
            "exercises", List.of(
                Map.of("name", "Incline Treadmill Intervals", "setsReps", "15 mins", "rest", "Steady"),
                Map.of("name", "Rowing Machine or Battle Ropes", "setsReps", "4 × 40s", "rest", "40s"),
                Map.of("name", "Kettlebell Deadlifts (Light)", "setsReps", "3 × 12", "rest", "60s"),
                Map.of("name", "Full-Body Hip & Shoulder Stretch", "setsReps", "8 mins", "rest", "Recovery"))));

    List<Map<String, String>> fatZones = List.of(
        Map.of(
            "zone", "Under 15%",
            "label", isTelugu ? "లీన్ / అథ్లెటిక్" : "Lean / Athletic",
            "guidance", isTelugu
                ? "మజిల్ మాస్ పెంచడానికి ప్రోటీన్ ఎక్కువగా తీసుకోండి & వారానికి 4 రోజులు స్ట్రెంగ్త్ ట్రైనింగ్ చేయండి."
                : "Focus on progressive overload (Days 1–3) and clean protein intake to build lean muscle.",
            "recommendedPlan", "Monthly (₹1,500) + Strength Coaching"),
        Map.of(
            "zone", "15–22%",
            "label", isTelugu ? "ఫిట్ & రీకాంప్" : "Fit & Recomp Zone",
            "guidance", isTelugu
                ? "బలం పెంచుతూనే ఫ్యాట్ తగ్గించడానికి 3 రోజుల వెయిట్ ట్రైనింగ్ + 1 రోజు కండిషనింగ్ ఉత్తమం."
                : "Ideal for body recomposition: follow all 4 beginner days plus 8,000 daily steps.",
            "recommendedPlan", "Quarterly (₹4,000) + BCA Check-ins"),
        Map.of(
            "zone", "22%+",
            "label", isTelugu ? "ఫ్యాట్ లాస్ ఫోకస్" : "Fat-Loss Focus",
            "guidance", isTelugu
                ? "జాయింట్లపై భారం పడకుండా లో-ఇంపాక్ట్ కార్డియో + మెషిన్ స్ట్రెంగ్త్ ట్రైనింగ్ & PT గైడెన్స్ తీసుకోండి."
                : "Combine low-impact incline cardio with full-body machines and guided PT nutrition habits.",
            "recommendedPlan", "Quarterly + PT Demo (Free BCA Scan)"));

    return Map.of(
        "title", isTelugu ? "టైగర్ ఫిట్‌నెస్ బిగినర్ ట్రైనింగ్ (4-రోజుల ప్లాన్)" : "Tiger Fitness Built-In Beginner Training (4-Day Foundation)",
        "subtitle", isTelugu
            ? "ఓనర్ Dhaman & సర్టిఫైడ్ ట్రైనర్లు కొత్త సభ్యుల కోసం రూపొందించిన సురక్షితమైన ప్రోగ్రామ్."
            : "Designed by Dhaman's coaching team for first-time gym members. Start light and track your Body Fat % every 4 weeks.",
        "days", days,
        "fatZones", fatZones);
  }
}
