package com.tigerfitness.repository;

import com.tigerfitness.model.GymProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GymProfileRepository extends JpaRepository<GymProfile, Long> {}
