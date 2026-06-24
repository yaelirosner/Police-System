package com.example.police.repositories;

import com.example.police.Entities.Incident;
import com.example.police.Entities.IncidentStatus;
import com.example.police.Entities.CrimeType;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentRepo extends CrudRepository<Incident, Long> {

    // חיפוש לפי סטטוס (נשאר אותו דבר)
    List<Incident> findByStatus(IncidentStatus status);

    // חיפוש לפי תאריך יצירה (נשאר אותו דבר)
    Optional<Incident> findByCreatedAt(LocalDateTime createdAt);

    // עדכון חשוב: חיפוש לפי סוג העבירה (עכשיו משתמש ב-Enum)
    List<Incident> findByType(CrimeType type);

    // בונוס לתיעוד: חיפוש כל האירועים בדחיפות מסוימת ומעלה
    List<Incident> findByPriorityGreaterThanEqual(Integer priority);
}