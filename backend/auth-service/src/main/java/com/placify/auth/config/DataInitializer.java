package com.placify.auth.config;

import com.placify.auth.model.Role;
import com.placify.auth.model.University;
import com.placify.auth.model.User;
import com.placify.auth.repository.UniversityRepository;
import com.placify.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
        UniversityRepository universityRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (universityRepository.count() > 0) {
            return;
        }

        University velTech = new University();
        velTech.setCode("VELTECH");
        velTech.setName("Vel Tech Rangarajan Dr. Sagunthala R&D Institute of Science and Technology");
        velTech.setShortName("VEL TECH");
        velTech.setDomain("veltech.edu.in");
        velTech.setLocation("Chennai, India");
        velTech.setTagline("Industry-Integrated Campus Placement Portal");
        velTech.setActive(true);
        velTech = universityRepository.save(velTech);

        University apex = new University();
        apex.setCode("APEX");
        apex.setName("Apex Institute of Technology");
        apex.setShortName("APEX TECH");
        apex.setDomain("apextech.edu.in");
        apex.setLocation("Bengaluru, India");
        apex.setTagline("Career Acceleration & Placement Suite");
        apex.setActive(true);
        apex = universityRepository.save(apex);

        createUser("Dr. Priya Ramanathan", "admin@veltech.edu.in", "Admin@123", Role.ADMIN, velTech);
        createUser("Arjun Subramanian", "arjun.student@veltech.edu.in", "Student@123", Role.STUDENT, velTech);
        createUser("Vikram Mehta", "hr@tcs-campus.com", "Recruiter@123", Role.RECRUITER, velTech);

        createUser("Prof. Karthik Nair", "admin@apextech.edu.in", "Admin@123", Role.ADMIN, apex);
        createUser("Sneha Kulkarni", "sneha.student@apextech.edu.in", "Student@123", Role.STUDENT, apex);
    }

    private void createUser(String fullName, String email, String rawPassword, Role role, University university) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setUniversity(university);
        user.setActive(true);
        userRepository.save(user);
    }
}
