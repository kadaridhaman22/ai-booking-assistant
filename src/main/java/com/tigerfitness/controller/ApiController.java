package com.tigerfitness.controller;

import com.tigerfitness.model.GymProfile;
import com.tigerfitness.model.Lead;
import com.tigerfitness.repository.GymProfileRepository;
import com.tigerfitness.repository.LeadRepository;
import com.tigerfitness.service.BeginnerTrainingService;
import com.tigerfitness.service.ChatConciergeService;
import com.tigerfitness.service.DataSeeder;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ApiController {

  private final GymProfileRepository gymRepo;
  private final LeadRepository leadRepo;
  private final BeginnerTrainingService trainingService;
  private final ChatConciergeService chatService;
  private final DataSeeder dataSeeder;

  public ApiController(
      GymProfileRepository gymRepo,
      LeadRepository leadRepo,
      BeginnerTrainingService trainingService,
      ChatConciergeService chatService,
      DataSeeder dataSeeder) {
    this.gymRepo = gymRepo;
    this.leadRepo = leadRepo;
    this.trainingService = trainingService;
    this.chatService = chatService;
    this.dataSeeder = dataSeeder;
  }

  @GetMapping("/health")
  public Map<String, String> health() {
    return Map.of(
        "status", "UP",
        "backend", "Spring Boot 3.5 + H2 SQL",
        "gym", "Tiger Fitness");
  }

  @GetMapping("/gym")
  public GymProfile getGym() {
    return gymRepo.findById(1L).orElseThrow();
  }

  @PutMapping("/gym")
  public GymProfile updateGym(@Valid @RequestBody GymProfile updated) {
    updated.setId(1L);
    return gymRepo.save(updated);
  }

  @GetMapping("/leads")
  public List<Lead> getLeads() {
    return leadRepo.findAllByOrderByIdDesc();
  }

  @GetMapping("/leads/stats")
  public Map<String, Long> getStats() {
    List<Lead> all = leadRepo.findAll();
    long totalLeads = all.size();
    long freeTrialsBooked = all.stream()
        .filter(l -> l.getVisitType().toLowerCase(Locale.ROOT).contains("trial"))
        .count();
    long ptInquiries = all.stream()
        .filter(l -> {
          String vt = l.getVisitType().toLowerCase(Locale.ROOT);
          return vt.contains("personal") || vt.contains("pt");
        })
        .count();
    long confirmedVisits = all.stream()
        .filter(l -> "Confirmed".equalsIgnoreCase(l.getStatus()))
        .count();
    return Map.of(
        "totalLeads", totalLeads,
        "freeTrialsBooked", freeTrialsBooked,
        "ptInquiries", ptInquiries,
        "confirmedVisits", confirmedVisits);
  }

  @PostMapping("/leads")
  @ResponseStatus(HttpStatus.CREATED)
  public Lead createLead(@Valid @RequestBody Lead lead) {
    lead.setId(null);
    return leadRepo.save(lead);
  }

  @PatchMapping("/leads/{id}/status")
  public Lead updateLeadStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
    Lead lead = leadRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead not found"));
    String status = body.get("status");
    if (status == null || (!status.equals("New") && !status.equals("Confirmed") && !status.equals("Joined"))) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
    }
    lead.setStatus(status);
    lead.setNew(false);
    return leadRepo.save(lead);
  }

  @DeleteMapping("/leads/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteLead(@PathVariable Long id) {
    if (!leadRepo.existsById(id)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead not found");
    }
    leadRepo.deleteById(id);
  }

  @GetMapping("/training/beginner")
  public Map<String, Object> getBeginnerTraining(@RequestParam(defaultValue = "en") String lang) {
    return trainingService.getBeginnerProgram(lang);
  }

  @SuppressWarnings("unchecked")
  @PostMapping("/chat")
  public Map<String, Object> chat(@RequestBody Map<String, Object> body) {
    String message = String.valueOf(body.getOrDefault("message", ""));
    String lang = String.valueOf(body.getOrDefault("lang", "en"));
    List<Map<String, String>> history = (List<Map<String, String>>) body.get("history");
    Map<String, String> pending = (Map<String, String>) body.get("pendingBooking");
    String apiKey = body.get("apiKey") == null ? "" : String.valueOf(body.get("apiKey"));
    String model = body.get("model") == null ? "gemini-2.5-flash" : String.valueOf(body.get("model"));
    return chatService.processChat(message, lang, history, pending, apiKey, model);
  }

  @PostMapping("/demo/reset")
  public Map<String, Object> resetDemo() {
    dataSeeder.resetDemoData();
    return Map.of("reset", true, "gym", gymRepo.findById(1L).orElseThrow());
  }
}
