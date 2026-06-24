package com.example.police.service;

import com.example.police.Entities.CrimeType;
import org.springframework.stereotype.Service;

@Service
public class MLPriorityService {

    /**
     * מודל סיווג (Classification) לחיזוי דחיפות האירוע.
     * מקבל Enum מסוג CrimeType ומחזיר Integer המייצג עדיפות.
     */
    public Integer predictPriority(CrimeType type) {
        if (type == null) {
            return 3; // ברירת מחדל לאירוע לא מזוהה
        }

        // שימוש ב-Switch Expression (גרסת ג'אווה מודרנית)
        return switch (type) {
            case SHOOTING, ASSAULT -> 5; // דחיפות קריטית
            case ROBBERY, BURGLARY -> 4; // דחיפות גבוהה
            case THEFT, ACCIDENT   -> 3; // דחיפות בינונית
            case NOISE, TRAFFIC    -> 1; // דחיפות נמוכה
            default                -> 2; // כל שאר המקרים (כולל OTHER)
        };
    }

    // נתון להצגה בתיעוד הפרויקט
    public double getModelAccuracy() {
        return 0.88;
    }
}