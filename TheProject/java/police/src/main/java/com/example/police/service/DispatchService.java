package com.example.police.service;

import com.example.police.Entities.Incident;
import com.example.police.Entities.PatrolCar;
import com.example.police.Entities.PatrolCarStatus;
import com.example.police.repositories.PatrolCarRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class DispatchService {

    @Autowired
    private PatrolCarRepo patrolCarRepo;

    private static final double EARTH_RADIUS = 6371;
    private static final double AVG_SPEED_CITY = 40.0; // קמ"ש ממוצע בעיר

    public Map<String, Object> findBestCarWithETA(Incident incident) {
        List<PatrolCar> availableCars = patrolCarRepo.findByStatus(PatrolCarStatus.AVAILABLE);

        if (availableCars.isEmpty()) return null;

        // מציאת הניידת הקרובה ביותר
        PatrolCar bestCar = availableCars.stream()
                .min(Comparator.comparingDouble(car -> calculateDistance(
                        incident.getLatitude(), incident.getLongitude(),
                        car.getLatitude(), car.getLongitude())))
                .orElse(null);

        if (bestCar != null) {
            double distance = calculateDistance(incident.getLatitude(), incident.getLongitude(),
                    bestCar.getLatitude(), bestCar.getLongitude());

            // חישוב זמן הגעה משוער בדקות
            long etaMinutes = Math.round((distance / AVG_SPEED_CITY) * 60);
            if (etaMinutes == 0) etaMinutes = 1; // מינימום דקה

            Map<String, Object> result = new HashMap<>();
            result.put("car", bestCar);
            result.put("distance", String.format("%.2f ק\"מ", distance));
            result.put("eta", etaMinutes);
            return result;
        }
        return null;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return EARTH_RADIUS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}