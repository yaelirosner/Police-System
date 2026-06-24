package com.example.police.service;

import com.example.police.Entities.Evidence;
import com.example.police.Entities.Incident;
import com.example.police.repositories.EvidenceRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EvidenceService {

    @Autowired
    private EvidenceRepo evidenceRepo;

    // קבלת רשימה של ראיות
    public List<Evidence> getEvidenceByIncidentId(Incident incidentId) {
        List<Evidence> list = evidenceRepo.findByIncident( incidentId);
        if (list.isEmpty()) {
            throw new RuntimeException("אין ראיות לאירוע זה");
        }
        return list;
    }

    // שירות הראיות
    public List<Evidence> getAllEvidence() {
        return evidenceRepo.findAll();  // מחזיר את כל הראיות מתוך הטבלה
    }

    // הוספת ראיה חדשה
    public void addEvidence(Evidence evidence) {
        Incident incident = evidence.getIncident();

        if (incident == null || incident.getId() == null) {
            throw new RuntimeException("Incident is required");
        }

        evidenceRepo.save(evidence);
    }
}
