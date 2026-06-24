package com.example.police.controller;

import com.example.police.Entities.Evidence;
import com.example.police.Entities.Incident;
import com.example.police.service.EvidenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/evidence")
public class EvidenceController {

    @Autowired
    private EvidenceService evidenceService;
//עובד
    // קבלת כל הראיות לאירוע מסוים
    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<List<Evidence>> getEvidenceByIncident(@PathVariable Incident incidentId) {
        return ResponseEntity.ok(evidenceService.getEvidenceByIncidentId(incidentId));
    }

    //עובד
    // קונטרולר הראיות
    @GetMapping("/all")
    public ResponseEntity<List<Evidence>> getAllEvidence() {
        return ResponseEntity.ok(evidenceService.getAllEvidence());  // מחזיר את כל הראיות
    }

    //עובד
    // הוספת ראיה חדשה
    @PostMapping("/add")
    public ResponseEntity<String> addEvidence(@RequestBody Evidence evidence) {
        evidenceService.addEvidence(evidence);  // מוודא שה-incident נמצא קודם
        return ResponseEntity.ok("Evidence added successfully");
    }
}
