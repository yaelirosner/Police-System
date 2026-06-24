package com.example.police.controller;

import com.example.police.Entities.Officer;
import com.example.police.jwt.JwtUtil;
import com.example.police.repositories.OfficerRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private OfficerRepo officerRepo;

    @Autowired
    private JwtUtil jwtUtil;


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestParam String name,
                                   @RequestParam String badgeNumber) {

        Officer officer = officerRepo.findByName(name)
                .orElseThrow(() -> new RuntimeException("Officer not found"));

        if (!officer.getBadgeNumber().equals(badgeNumber)) {
            throw new RuntimeException("Wrong credentials");
        }

        String token = jwtUtil.generateToken(
                officer.getName(),
                officer.getRole().name()
        );

        return ResponseEntity.ok(token);
    }
}
