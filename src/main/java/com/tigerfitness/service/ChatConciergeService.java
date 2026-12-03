package com.tigerfitness.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tigerfitness.model.GymProfile;
import com.tigerfitness.model.Lead;
import com.tigerfitness.repository.GymProfileRepository;
import com.tigerfitness.repository.LeadRepository;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class ChatConciergeService {

  private static final Pattern BOOKING_TAG_PATTERN =
      Pattern.compile("\\[BOOKING_JSON\\]([\\s\\S]*?)\\[/BOOKING_JSON\\]");
  private static final Pattern PHONE_PATTERN = Pattern.compile("(?:\\+?91)?([6-9]\\d{9})");
  private static final Pattern SLOT_PATTERN = Pattern.compile(
      "\\b((?:today|tomorrow|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)?\\s*(?:\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)|morning|evening|afternoon)(?:\\s*\\((?:morning|evening)\\))?)\\b",
      Pattern.CASE_INSENSITIVE);
  private static final Pattern FAT_PATTERN = Pattern.compile(
      "\\b(under\\s*\\d{1,2}\\s*%|\\d{1,2}\\s*[-–]\\s*\\d{1,2}\\s*%|\\d{1,2}(?:\\.\\d)?\\s*%\\+?)",
      Pattern.CASE_INSENSITIVE);

  private final GymProfileRepository gymRepo;
  private final LeadRepository leadRepo;
  private final ObjectMapper objectMapper;

  public ChatConciergeService(
      GymProfileRepository gymRepo,
      LeadRepository leadRepo,
      ObjectMapper objectMapper) {
    this.gymRepo = gymRepo;
    this.leadRepo = leadRepo;
    this.objectMapper = objectMapper;
  }

  public Map<String, Object> processChat(
      String message,
      String lang,
      List<Map<String, String>> history,
      Map<String, String> pendingState,
      String apiKey,
      String model) {

    GymProfile gym = gymRepo.findById(1L).orElseThrow();
    String effectiveKey = (apiKey != null && !apiKey.isBlank())
        ? apiKey.trim()
        : System.getenv("GEMINI_API_KEY");

    boolean useGemini = effectiveKey != null && !effectiveKey.isBlank();
    String rawReply;
    Map<String, String> nextPending = new LinkedHashMap<>();
    if (pendingState != null) {
      nextPending.putAll(pendingState);
    }

    if (useGemini) {
      rawReply = callGemini(gym, lang, history, effectiveKey, model);
    } else {
      rawReply = runJavaDemoConcierge(gym, message, lang, nextPending);
    }

    Matcher matcher = BOOKING_TAG_PATTERN.matcher(rawReply);
    String cleanText = matcher.replaceAll("").trim();
    Lead savedLead = null;

    Matcher jsonMatcher = BOOKING_TAG_PATTERN.matcher(rawReply);
    if (jsonMatcher.find()) {
      try {
        JsonNode node = objectMapper.readTree(jsonMatcher.group(1).trim());
        if (node.hasNonNull("name") && node.hasNonNull("phone")
            && node.hasNonNull("visitType") && node.hasNonNull("fitnessGoal")
            && node.hasNonNull("slot")) {
          leadRepo.findAll().forEach(existing -> {
            if (existing.isNew()) {
              existing.setNew(false);
              leadRepo.save(existing);
            }
          });
          String fatVal = node.path("fatPercentage").asText("Free BCA Scan");
          Lead lead = new Lead(
              node.get("name").asText(),
              node.get("phone").asText(),
              node.get("visitType").asText(),
              node.get("fitnessGoal").asText(),
              fatVal.isBlank() ? "Free BCA Scan" : fatVal,
              node.get("slot").asText(),
              useGemini ? "Java + Gemini AI" : "Java AI Reception",
              "New",
              true);
          savedLead = leadRepo.save(lead);
        }
      } catch (Exception ignored) {
        savedLead = null;
      }
    }

    Map<String, Object> result = new LinkedHashMap<>();
    result.put("reply", cleanText);
    result.put("pendingBooking", nextPending);
    result.put("bookedLead", savedLead);
    result.put("mode", useGemini ? "gemini" : "java-demo");
    return result;
  }

  private String callGemini(
      GymProfile gym,
      String lang,
      List<Map<String, String>> history,
      String apiKey,
      String model) {
    try {
      String selectedModel = (model != null && !model.isBlank()) ? model.trim() : "gemini-2.5-flash";
      String url = "https://generativelanguage.googleapis.com/v1beta/models/"
          + URLEncoder.encode(selectedModel, StandardCharsets.UTF_8)
          + ":generateContent?key="
          + URLEncoder.encode(apiKey, StandardCharsets.UTF_8);

      List<Map<String, Object>> contents = new ArrayList<>();
      if (history != null) {
        for (Map<String, String> item : history) {
          String role = "user".equals(item.get("role")) ? "user" : "model";
          contents.add(Map.of(
              "role", role,
              "parts", List.of(Map.of("text", item.getOrDefault("text", "")))));
        }
      }

      String sysPrompt = String.format(
          "You are the 24/7 AI Receptionist for %s (Owner: %s, Location: %s). "
              + "Timings: %s. Facilities: %s. Plans:\n%s\n"
              + "Preferred language: %s (match English, Telugu, or Tenglish). "
              + "Collect Full Name, 10-digit Phone, Visit Type, Fitness Goal, Body Fat %% (or Free BCA Scan), and Date/Time Slot. "
              + "When all 6 are collected, confirm warmly and append at the end: "
              + "[BOOKING_JSON]{\"name\":\"...\",\"phone\":\"...\",\"visitType\":\"...\",\"fitnessGoal\":\"...\",\"fatPercentage\":\"...\",\"slot\":\"...\"}[/BOOKING_JSON]",
          gym.getGymName(),
          gym.getOwnerName(),
          gym.getLocation(),
          gym.getTimings(),
          gym.getFacilities(),
          gym.getPlansText(),
          "te".equalsIgnoreCase(lang) ? "Telugu" : "English");

      Map<String, Object> payload = Map.of(
          "contents", contents,
          "systemInstruction", Map.of("parts", List.of(Map.of("text", sysPrompt))),
          "generationConfig", Map.of("temperature", 0.4, "maxOutputTokens", 480));

      HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
      conn.setRequestMethod("POST");
      conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
      conn.setConnectTimeout(15000);
      conn.setReadTimeout(25000);
      conn.setDoOutput(true);
      byte[] jsonBytes = objectMapper.writeValueAsString(payload).getBytes(StandardCharsets.UTF_8);
      try (OutputStream os = conn.getOutputStream()) {
        os.write(jsonBytes);
      }

      int status = conn.getResponseCode();
      if (status < 200 || status >= 300) {
        throw new IllegalStateException("Gemini API error: HTTP " + status);
      }
      try (InputStream is = conn.getInputStream()) {
        JsonNode root = objectMapper.readTree(is);
        return root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText();
      }
    } catch (Exception ex) {
      throw new IllegalStateException(ex.getMessage(), ex);
    }
  }

  private String runJavaDemoConcierge(
      GymProfile gym,
      String userText,
      String lang,
      Map<String, String> pending) {
    String text = userText == null ? "" : userText.trim();
    String lower = text.toLowerCase(Locale.ROOT);
    boolean isTe = "te".equalsIgnoreCase(lang) || text.codePoints().anyMatch(cp -> cp >= 0x0C00 && cp <= 0x0C7F);
    boolean isActive = "true".equals(pending.get("active"));

    if (!isActive && (lower.contains("beginner") || lower.contains("workout") || text.contains("బిగినర్"))) {
      return isTe
          ? gym.getGymName() + " లో 4-రోజుల బిగినర్ ట్రైనింగ్ ప్రోగ్రామ్ (Upper Push, Upper Pull, Legs & Core, Conditioning) అందుబాటులో ఉంది. 'Beginner Training' ట్యాబ్‌లో పూర్తి షెడ్యూల్ చూడండి లేదా ఫ్రీ ట్రయల్ బుక్ చేయండి!"
          : gym.getGymName() + " includes a built-in 4-Day Beginner Training Program (Push, Pull, Legs & Core, Conditioning + Body Fat % tracking). Check the Beginner Training tab or book a Free Trial Pass!";
    }

    if (!isActive && (lower.contains("plan") || lower.contains("price") || lower.contains("fee")
        || text.contains("ప్లాన్స్") || text.contains("ఫీజులు"))) {
      return isTe
          ? gym.getGymName() + " (ఓనర్: " + gym.getOwnerName() + ") ప్లాన్స్:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• Personal Training Add-on: ₹5,000/నెల.\nఫ్రీ ట్రయల్ & బాడీ ఫ్యాట్ % స్కాన్ బుక్ చేయాలా?"
          : gym.getGymName() + " Membership Plans:\n• Monthly: ₹1,500\n• Quarterly: ₹4,000\n• Half-Yearly: ₹7,500\n• Annual: ₹12,000\n• Personal Training Add-ons from ₹5,000/mo.\nWant to book a Free Trial Pass + Free Body Fat % scan?";
    }

    if (!isActive && (lower.contains("timing") || lower.contains("facilit") || lower.contains("open")
        || text.contains("సమయాలు") || text.contains("సౌకర్యాలు"))) {
      return isTe
          ? gym.getGymName() + " సమయాలు: " + gym.getTimings() + ".\nసౌకర్యాలు: " + gym.getFacilities() + ". ట్రయల్ బుక్ చేయాలా?"
          : "Open " + gym.getTimings() + " at " + gym.getLocation() + ".\nFacilities: " + gym.getFacilities() + ". Ready to book a Free Trial?";
    }

    if (!isActive && (lower.contains("personal training") || lower.contains("pt intro") || text.contains("పర్సనల్ ట్రైనర్"))) {
      return isTe
          ? "ఓనర్ " + gym.getOwnerName() + " టీమ్ ఆధ్వర్యంలో 1-on-1 Personal Training (₹5,000/నెల నుండి) Weight Loss, Muscle Gain & Body Fat % తగ్గింపు కోసం ఉంది. PT Demo బుక్ చేయాలా?"
          : "Our 1-on-1 Personal Training under owner " + gym.getOwnerName() + "'s team (from ₹5,000/mo) covers Weight Loss, Muscle Gain, Strength, and Body Fat % coaching. Book a Personal Training Demo?";
    }

    Matcher phoneM = PHONE_PATTERN.matcher(text.replaceAll("[\\s-]", ""));
    boolean wantsToBook = isActive || lower.contains("book") || lower.contains("trial")
        || text.contains("బుక్") || text.contains("ట్రయల్") || phoneM.find();

    if (!wantsToBook) {
      return isTe
          ? gym.getGymName() + " (ఓనర్: " + gym.getOwnerName() + ") కు స్వాగతం! మెంబర్‌షిప్ ప్లాన్స్, బిగినర్ ట్రైనింగ్, బాడీ ఫ్యాట్ % స్కాన్ లేదా ఫ్రీ ట్రయల్ కోసం కింది బటన్లను ట్యాప్ చేయండి."
          : "Welcome to " + gym.getGymName() + " (Owner: " + gym.getOwnerName() + ")! Tap a quick action below for Plans, Timings & Facilities, Built-In Beginner Training, or to Book a Free Trial.";
    }

    pending.put("active", "true");
    Matcher phoneExtract = PHONE_PATTERN.matcher(text.replaceAll("[\\s-]", ""));
    if (phoneExtract.find()) {
      pending.put("phone", phoneExtract.group(1));
    }

    if (lower.contains("personal training") || lower.contains("pt demo") || text.contains("పర్సనల్ ట్రైనర్")) {
      pending.put("visitType", "Personal Training Demo");
    } else if (lower.contains("tour") || lower.contains("membership") || text.contains("మెంబర్‌షిప్")) {
      pending.put("visitType", "Gym Tour & Membership");
    } else if (lower.contains("trial") || text.contains("ట్రయల్")) {
      pending.put("visitType", "Free Trial Pass");
    }

    if (lower.contains("weight loss") || lower.contains("fat loss") || text.contains("బరువు తగ్గ")) {
      pending.put("fitnessGoal", "Weight Loss");
    } else if (lower.contains("muscle") || text.contains("మజిల్")) {
      pending.put("fitnessGoal", "Muscle Gain");
    } else if (lower.contains("strength")) {
      pending.put("fitnessGoal", "Strength");
    } else if (lower.contains("general fitness") || lower.contains("fitness")) {
      pending.put("fitnessGoal", "General Fitness");
    }

    Matcher fatM = FAT_PATTERN.matcher(text);
    String matchedFat = "";
    if (fatM.find()) {
      matchedFat = fatM.group(0);
      pending.put("fatPercentage", fatM.group(1).replaceAll("\\s+", ""));
    } else if (lower.contains("bca") || lower.contains("not sure") || lower.contains("free scan")) {
      pending.put("fatPercentage", "Free BCA Scan");
    }

    Matcher slotM = SLOT_PATTERN.matcher(text);
    String matchedSlot = "";
    if (slotM.find() && slotM.group(1).trim().length() >= 3) {
      matchedSlot = slotM.group(1).trim().replaceAll("\\s+", " ");
      if (matchedSlot.toLowerCase(Locale.ROOT).contains("am") && !matchedSlot.toLowerCase(Locale.ROOT).contains("morning")) {
        matchedSlot += " (Morning)";
      } else if (matchedSlot.toLowerCase(Locale.ROOT).contains("pm") && !matchedSlot.toLowerCase(Locale.ROOT).contains("evening")) {
        matchedSlot += " (Evening)";
      }
      pending.put("slot", Character.toUpperCase(matchedSlot.charAt(0)) + matchedSlot.substring(1));
    }

    if (pending.getOrDefault("name", "").isBlank()) {
      Matcher explicitName = Pattern.compile(
          "(?i)(?:my name is|i am|i'm|name[:\\s]+|for)\\s+([a-zA-Z]+(?:\\s+[a-zA-Z]+){0,2})").matcher(text);
      if (explicitName.find()) {
        String candidate = explicitName.group(1).trim();
        if (!candidate.toLowerCase(Locale.ROOT).matches(".*\\b(free|trial|pass|demo|tour|tomorrow|today|morning|evening)\\b.*")) {
          pending.put("name", candidate);
        }
      }
    }

    if (pending.getOrDefault("name", "").isBlank()) {
      String cleaned = text
          .replaceAll("(?:\\+?91)?[\\s-]*[6-9]\\d{9}", "")
          .replace(matchedSlot, "")
          .replace(matchedFat, "")
          .replaceAll("\\b\\d+\\b", "")
          .replaceAll("(?i)\\b(book|free|trial|pass|personal|training|demo|gym|tour|membership|weight|loss|muscle|gain|general|fitness|strength|morning|evening|afternoon|tomorrow|today|slot|fat|percentage|body|bca|scan|not|sure|under|for|at|on|my|phone|number|name|is|a)\\b", "")
          .replaceAll("[,\\.\\-%+]+", " ")
          .replaceAll("\\s+", " ")
          .trim();
      if (cleaned.length() >= 2 && cleaned.length() <= 36 && cleaned.matches("[a-zA-Z\\s]+")) {
        pending.put("name", cleaned);
      }
    }

    List<String> missing = new ArrayList<>();
    if (pending.getOrDefault("name", "").isBlank()) missing.add(isTe ? "పూర్తి పేరు" : "Full Name");
    if (pending.getOrDefault("phone", "").isBlank()) missing.add(isTe ? "10-అంకెల ఫోన్ నంబర్" : "10-digit Phone Number");
    if (pending.getOrDefault("visitType", "").isBlank()) missing.add("Visit Type (Free Trial Pass / PT Demo / Gym Tour)");
    if (pending.getOrDefault("fitnessGoal", "").isBlank()) missing.add("Fitness Goal (Weight Loss / Muscle Gain / General Fitness / Strength)");
    if (pending.getOrDefault("fatPercentage", "").isBlank()) missing.add("Body Fat % (or Free BCA Scan)");
    if (pending.getOrDefault("slot", "").isBlank()) missing.add("Preferred Date & Time Slot");

    if (!missing.isEmpty()) {
      String ask = String.join(isTe ? " మరియు " : " and ", missing.subList(0, Math.min(2, missing.size())));
      return isTe ? "దయచేసి " + ask + " చెప్పండి." : "Please share " + ask + ".";
    }

    Map<String, String> confirmed = new LinkedHashMap<>();
    confirmed.put("name", pending.get("name"));
    confirmed.put("phone", pending.get("phone"));
    confirmed.put("visitType", pending.get("visitType"));
    confirmed.put("fitnessGoal", pending.get("fitnessGoal"));
    confirmed.put("fatPercentage", pending.get("fatPercentage"));
    confirmed.put("slot", pending.get("slot"));
    pending.clear();

    try {
      String json = objectMapper.writeValueAsString(confirmed);
      String msg = isTe
          ? "కన్ఫర్మ్ అయింది " + confirmed.get("name") + "! " + confirmed.get("slot") + " కి మీ " + confirmed.get("visitType") + " (" + confirmed.get("fitnessGoal") + " • Fat %: " + confirmed.get("fatPercentage") + ") బుక్ అయింది."
          : "Locked in, " + confirmed.get("name") + "! Your " + confirmed.get("visitType") + " (" + confirmed.get("fitnessGoal") + " • Fat %: " + confirmed.get("fatPercentage") + ") is confirmed for " + confirmed.get("slot") + " at " + gym.getGymName() + ".";
      return msg + "\n[BOOKING_JSON]" + json + "[/BOOKING_JSON]";
    } catch (Exception ex) {
      return "Booking saved!";
    }
  }
}
