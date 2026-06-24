package com.example.police.controller;

import com.example.police.Entities.PatrolCar;
import com.example.police.Entities.PatrolCarStatus;
import com.example.police.service.PatrolCarService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/patrol-cars")
 public class PatrolCarController {

    @Autowired
    private PatrolCarService patrolCarService;

    @GetMapping("/all")
    public ResponseEntity<List<PatrolCar>> getAll() {
        return ResponseEntity.ok(patrolCarService.getAllCars());
    }

    // בתוך PatrolCarController.java
    @PostMapping("/add")
    public ResponseEntity<?> addCar(@RequestBody PatrolCar patrolCar) {
        patrolCarService.addPatrolCar(patrolCar);
        // מחזירים אובייקט JSON במקום String פשוט
        return ResponseEntity.ok().body(java.util.Map.of("message", "Patrol car added successfully"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        try {
            String statusStr = payload.get("status");
            PatrolCarStatus status = PatrolCarStatus.valueOf(statusStr);
            patrolCarService.updateStatus(id, status);
            return ResponseEntity.ok(Map.of("message", "Status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status or ID"));
        }
    }

    /**
     * מחיקת ניידת לפי ID
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCar(@PathVariable Long id) {
        try {
            patrolCarService.deletePatrolCar(id);
            return ResponseEntity.ok(Map.of("message", "Patrol car deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}