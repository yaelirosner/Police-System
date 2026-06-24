package com.example.police.controller;

import com.example.police.Entities.CrimeType;
import com.example.police.Entities.Incident;
import com.example.police.Entities.IncidentStatus;
import com.example.police.service.IncidentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/incidents")
@CrossOrigin(origins = "*")
public class IncidentController {

    @Autowired
    private IncidentService incidentService;

    @GetMapping("/all")
    public ResponseEntity<List<Incident>> getAll() {
        return ResponseEntity.ok(incidentService.getAllIncidents());
    }

    @PostMapping("/add")
    public ResponseEntity<String> addIncident(@RequestBody Incident incident) {
        String response = incidentService.addIncident(incident);
        return ResponseEntity.ok(response);
    }

    // נתיב חדש: מפעיל את הלוגיקה של שיבוץ אירועים ממתינים (OPEN)
    @PostMapping("/dispatch-pending")
    public ResponseEntity<String> dispatchPending() {
        incidentService.tryToDispatchPendingIncidents();
        return ResponseEntity.ok("Dispatch attempt completed");
    }

    @GetMapping("/stats/by-type")
    public ResponseEntity<Map<CrimeType, Long>> getStatsByType() {
        Map<CrimeType, Long> stats = new HashMap<>();
        for (CrimeType type : CrimeType.values()) {
            stats.put(type, incidentService.countIncidentsByType(type));
        }
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Incident>> getByStatus(@PathVariable IncidentStatus status) {
        return ResponseEntity.ok(incidentService.getIncidentsByStatus(status));
    }

    @PutMapping("/status/by-date")
    public ResponseEntity<String> updateStatusByDate(
            @RequestParam String date,
            @RequestParam IncidentStatus status) {
        LocalDateTime dateTime = LocalDateTime.parse(date);
        incidentService.updateIncidentStatusByCreatedAt(dateTime, status);
        return ResponseEntity.ok("Incident status updated");
    }
}