package com.example.police.repositories;

import com.example.police.Entities.PatrolCar;
import com.example.police.Entities.PatrolCarStatus;
import jakarta.transaction.Transactional;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatrolCarRepo extends CrudRepository<PatrolCar, Long> {

    // חיפוש ניידות פנויות
    List<PatrolCar> findByStatus(PatrolCarStatus status);

    // חיפוש ניידת לפי מספר רישוי
    PatrolCar findByCarNumber(String carNumber);

    // עדכון מיקום של ניידת
    // לא צריך פונקציה זו ב-Repository, כי נעשה על ידי PATCH באמצעות Controller
    @Transactional
    void deleteByCarNumber(String carNumber);
}
