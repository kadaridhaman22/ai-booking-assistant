package com.tigerfitness.service;

import com.tigerfitness.model.GymProfile;
import com.tigerfitness.model.Lead;
import com.tigerfitness.repository.GymProfileRepository;
import com.tigerfitness.repository.LeadRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DataSeeder implements CommandLineRunner {

  private final GymProfileRepository gymRepo;
  private final LeadRepository leadRepo;

  public DataSeeder(GymProfileRepository gymRepo, LeadRepository leadRepo) {
    this.gymRepo = gymRepo;
    this.leadRepo = leadRepo;
  }

  @Override
  public void run(String... args) {
    if (gymRepo.count() == 0) {
      gymRepo.save(createDefaultGym());
    }
    if (leadRepo.count() == 0) {
      leadRepo.saveAll(createDefaultLeads());
    }
  }

  @Transactional
  public void resetDemoData() {
    gymRepo.save(createDefaultGym());
    leadRepo.deleteAll();
    leadRepo.saveAll(createDefaultLeads());
  }

  public GymProfile createDefaultGym() {
    return new GymProfile(
        1L,
        "Tiger Fitness",
        "Dhaman",
        "Main Road, Hanamkonda, Telangana",
        "Mon–Sat: 5:30 AM – 10:00 PM | Sun: 7:00 AM – 2:00 PM",
        "Strength & Free Weights, Cardio Zone, CrossFit/Functional Area, Free Body Fat % & BCA Scan, Certified Trainers, Lockers & Shower",
        0,
        String.join(
            "\n",
            "Monthly: ₹1,500",
            "Quarterly: ₹4,000",
            "Half-Yearly: ₹7,500",
            "Annual: ₹12,000",
            "Personal Training Add-on (12 Sessions): ₹5,000 / month",
            "Personal Training Pro Add-on (24 Sessions): ₹8,500 / month",
            "Body Fat % & BCA Assessment: Included Free with Trial"));
  }

  public List<Lead> createDefaultLeads() {
    return List.of(
        new Lead(
            "Arjun Reddy",
            "9000112233",
            "Gym Tour & Membership",
            "Strength",
            "15%",
            "Today 7:00 AM (Morning)",
            "Java AI Reception",
            "Joined",
            false),
        new Lead(
            "Sneha Verma",
            "9177098765",
            "Personal Training Demo",
            "Weight Loss",
            "27%",
            "Tomorrow 6:30 PM (Evening)",
            "Java AI Reception",
            "New",
            false),
        new Lead(
            "Karthik Rao",
            "9848012345",
            "Free Trial Pass",
            "Muscle Gain",
            "18%",
            "Tomorrow 6:30 AM (Morning)",
            "Java AI Reception",
            "Confirmed",
            false));
  }
}
