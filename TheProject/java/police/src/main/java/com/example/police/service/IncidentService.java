package com.example.police.service;

import com.example.police.Entities.*;
import com.example.police.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class IncidentService {

    @Autowired
    private IncidentRepo incidentRepo;

    @Autowired
    private PatrolCarRepo patrolCarRepo;

    @Autowired
    private DispatchService dispatchService;

    @Autowired
    private MLPriorityService mlService;

    @Transactional
    public String addIncident(Incident incident) {
        Integer autoPriority = mlService.predictPriority(incident.getType());
        incident.setPriority(autoPriority);

        Map<String, Object> dispatchInfo = dispatchService.findBestCarWithETA(incident);

        if (dispatchInfo != null) {
            PatrolCar closestCar = (PatrolCar) dispatchInfo.get("car");
            String distance = (String) dispatchInfo.get("distance");
            Long eta = (Long) dispatchInfo.get("eta");

            incident.setPatrolCar(closestCar);
            incident.setStatus(IncidentStatus.IN_PROGRESS);
            closestCar.setStatus(PatrolCarStatus.IN_MISSION);

            patrolCarRepo.save(closestCar);
            incidentRepo.save(incident);

            return String.format("🚨 שיגור מוצלח: ניידת %s בדרך! מרחק: %s. זמן הגעה משוער: %d דקות.",
                    closestCar.getCallSign(), distance, eta);
        } else {
            incident.setStatus(IncidentStatus.OPEN);
            incidentRepo.save(incident);
            return "⚠️ שיומת לב: אין ניידות פנויות כרגע. האירוע נרשם במערכת וממתין לשיבוץ.";
        }
    }

    // --- המתודה החדשה לשיבוץ אוטומטי של אירועים ממתינים ---
    @Transactional
    public void tryToDispatchPendingIncidents() {
        List<Incident> pendingIncidents = incidentRepo.findByStatus(IncidentStatus.OPEN);

        for (Incident incident : pendingIncidents) {
            Map<String, Object> dispatchInfo = dispatchService.findBestCarWithETA(incident);

            if (dispatchInfo != null) {
                PatrolCar closestCar = (PatrolCar) dispatchInfo.get("car");

                incident.setPatrolCar(closestCar);
                incident.setStatus(IncidentStatus.IN_PROGRESS);
                closestCar.setStatus(PatrolCarStatus.IN_MISSION);

                patrolCarRepo.save(closestCar);
                incidentRepo.save(incident);
            }
        }
    }

    public List<Incident> getAllIncidents() {
        return (List<Incident>) incidentRepo.findAll();
    }

    public List<Incident> getIncidentsByStatus(IncidentStatus status) {
        return incidentRepo.findByStatus(status);
    }

    public void updateIncidentStatusByCreatedAt(LocalDateTime createdAt, IncidentStatus status) {
        incidentRepo.findByCreatedAt(createdAt).ifPresent(incident -> {
            incident.setStatus(status);
            incidentRepo.save(incident);
        });
    }

    public long countIncidentsByType(CrimeType type) {
        return incidentRepo.findByType(type).size();
    }
}