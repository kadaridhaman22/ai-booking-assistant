package com.tigerfitness;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:tigerfitnesstest;DB_CLOSE_DELAY=-1"
})
class TigerFitnessApplicationTests {

  @Autowired
  private MockMvc mockMvc;

  @Autowired
  private ObjectMapper objectMapper;

  @Test
  void healthAndGymProfileLoadDefaults() throws Exception {
    mockMvc.perform(get("/api/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status", is("UP")))
        .andExpect(jsonPath("$.gym", is("Tiger Fitness")));

    mockMvc.perform(get("/api/gym"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.gymName", is("Tiger Fitness")))
        .andExpect(jsonPath("$.ownerName", is("Dhaman")));
  }

  @Test
  void beginnerTrainingProvidesFourDaysAndBodyFatZones() throws Exception {
    mockMvc.perform(get("/api/training/beginner").param("lang", "en"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.days", hasSize(4)))
        .andExpect(jsonPath("$.fatZones", hasSize(3)));

    mockMvc.perform(get("/api/training/beginner").param("lang", "te"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.days", hasSize(4)))
        .andExpect(jsonPath("$.fatZones", hasSize(3)));
  }

  @Test
  void chatBookingSavesLeadToH2AndUpdatesStats() throws Exception {
    String payload = objectMapper.writeValueAsString(Map.of(
        "message", "Book Free Trial Pass for Vikram Singh, phone 9876543210, Weight Loss, fat 21%, Tomorrow 7:00 AM",
        "lang", "en",
        "pendingBooking", Map.of()));

    MvcResult res = mockMvc.perform(post("/api/chat")
            .contentType(MediaType.APPLICATION_JSON)
            .content(payload))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.mode", is("java-demo")))
        .andExpect(jsonPath("$.bookedLead.name", is("Vikram Singh")))
        .andExpect(jsonPath("$.bookedLead.fatPercentage", is("21%")))
        .andReturn();

    JsonNode body = objectMapper.readTree(res.getResponse().getContentAsString());
    long createdId = body.get("bookedLead").get("id").asLong();

    mockMvc.perform(get("/api/leads/stats"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalLeads", greaterThanOrEqualTo(4)));

    mockMvc.perform(patch("/api/leads/" + createdId + "/status")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"Confirmed\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status", is("Confirmed")));

    mockMvc.perform(delete("/api/leads/" + createdId))
        .andExpect(status().isNoContent());
  }

  @Test
  void updateGymProfilePersistsChanges() throws Exception {
    String updated = objectMapper.writeValueAsString(Map.of(
        "gymName", "Tiger Fitness",
        "ownerName", "Dhaman",
        "location", "Hanamkonda Main Road",
        "timings", "Mon-Sat 5:30 AM - 10:00 PM",
        "facilities", "Weights, Cardio, Free Body Fat % Scan",
        "trialFee", 0,
        "plansText", "Monthly: ₹1,500"));

    mockMvc.perform(put("/api/gym")
            .contentType(MediaType.APPLICATION_JSON)
            .content(updated))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.location", is("Hanamkonda Main Road")));
  }
}
