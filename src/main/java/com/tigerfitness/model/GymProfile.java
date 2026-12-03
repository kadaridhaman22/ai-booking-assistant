package com.tigerfitness.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "gym_profile")
public class GymProfile {

  @Id
  private Long id = 1L;

  @NotBlank
  @Column(nullable = false)
  private String gymName;

  @NotBlank
  @Column(nullable = false)
  private String ownerName;

  @NotBlank
  @Column(nullable = false)
  private String location;

  @NotBlank
  @Column(nullable = false)
  private String timings;

  @NotBlank
  @Column(nullable = false, length = 1000)
  private String facilities;

  @Min(0)
  @Column(nullable = false)
  private Integer trialFee = 0;

  @NotBlank
  @Column(nullable = false, length = 2000)
  private String plansText;

  public GymProfile() {}

  public GymProfile(
      Long id,
      String gymName,
      String ownerName,
      String location,
      String timings,
      String facilities,
      Integer trialFee,
      String plansText) {
    this.id = id;
    this.gymName = gymName;
    this.ownerName = ownerName;
    this.location = location;
    this.timings = timings;
    this.facilities = facilities;
    this.trialFee = trialFee;
    this.plansText = plansText;
  }

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }

  public String getGymName() { return gymName; }
  public void setGymName(String gymName) { this.gymName = gymName; }

  public String getOwnerName() { return ownerName; }
  public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

  public String getLocation() { return location; }
  public void setLocation(String location) { this.location = location; }

  public String getTimings() { return timings; }
  public void setTimings(String timings) { this.timings = timings; }

  public String getFacilities() { return facilities; }
  public void setFacilities(String facilities) { this.facilities = facilities; }

  public Integer getTrialFee() { return trialFee; }
  public void setTrialFee(Integer trialFee) { this.trialFee = trialFee; }

  public String getPlansText() { return plansText; }
  public void setPlansText(String plansText) { this.plansText = plansText; }
}
