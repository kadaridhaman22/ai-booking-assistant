package com.tigerfitness.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

@Entity
@Table(name = "leads")
public class Lead {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotBlank
  @Column(nullable = false)
  private String name;

  @NotBlank
  @Column(nullable = false, length = 20)
  private String phone;

  @NotBlank
  @Column(nullable = false)
  private String visitType;

  @NotBlank
  @Column(nullable = false)
  private String fitnessGoal;

  @Column(nullable = false)
  private String fatPercentage = "Free BCA Scan";

  @NotBlank
  @Column(nullable = false)
  private String slot;

  @Column(nullable = false)
  private String source = "Java AI Reception";

  @Column(nullable = false)
  private String status = "New";

  @Column(nullable = false)
  private boolean isNew = false;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Lead() {}

  public Lead(
      String name,
      String phone,
      String visitType,
      String fitnessGoal,
      String fatPercentage,
      String slot,
      String source,
      String status,
      boolean isNew) {
    this.name = name;
    this.phone = phone;
    this.visitType = visitType;
    this.fitnessGoal = fitnessGoal;
    this.fatPercentage = fatPercentage;
    this.slot = slot;
    this.source = source;
    this.status = status;
    this.isNew = isNew;
    this.createdAt = Instant.now();
  }

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }

  public String getName() { return name; }
  public void setName(String name) { this.name = name; }

  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }

  public String getVisitType() { return visitType; }
  public void setVisitType(String visitType) { this.visitType = visitType; }

  public String getFitnessGoal() { return fitnessGoal; }
  public void setFitnessGoal(String fitnessGoal) { this.fitnessGoal = fitnessGoal; }

  public String getFatPercentage() { return fatPercentage; }
  public void setFatPercentage(String fatPercentage) { this.fatPercentage = fatPercentage; }

  public String getSlot() { return slot; }
  public void setSlot(String slot) { this.slot = slot; }

  public String getSource() { return source; }
  public void setSource(String source) { this.source = source; }

  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }

  @JsonProperty("isNew")
  public boolean isNew() { return isNew; }
  @JsonProperty("isNew")
  public void setNew(boolean isNew) { this.isNew = isNew; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
