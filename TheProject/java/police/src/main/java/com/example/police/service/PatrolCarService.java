package com.example.police.service;

import com.example.police.Entities.PatrolCar;
import com.example.police.Entities.PatrolCarStatus;
import com.example.police.repositories.PatrolCarRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PatrolCarService {

    @Autowired
    private PatrolCarRepo patrolCarRepo;

    // הוספת ניידת חדשה
    public void addPatrolCar(PatrolCar patrolCar) {
        if (patrolCarRepo.findByCarNumber(patrolCar.getCarNumber()) != null) {
            throw new RuntimeException("ניידת עם מספר לוחית רישוי זהה כבר קיימת");
        }
        patrolCarRepo.save(patrolCar);
    }
    // קבלת כל הניידות הקיימות במערכת
    public List<PatrolCar> getAllCars() {
        return (List<PatrolCar>) patrolCarRepo.findAll();
    }

    // עדכון סטטוס ניידת לפי מספר רישוי
    // מחיקת ניידת לפי מזהה (ID) - הכי בטוח
    public void deletePatrolCar(Long id) {
        if (!patrolCarRepo.existsById(id)) {
            throw new RuntimeException("ניידת לא נמצאה");
        }
        patrolCarRepo.deleteById(id);
    }

    // עדכון סטטוס ניידת לפי ID (לסנכרון מלא עם ה-React)
    public PatrolCar updateStatus(Long id, PatrolCarStatus status) {
        Optional<PatrolCar> carOpt = patrolCarRepo.findById(id);
        if (carOpt.isEmpty()) {
            throw new RuntimeException("ניידת לא נמצאה");
        }
        PatrolCar car = carOpt.get();
        car.setStatus(status);
        return patrolCarRepo.save(car);
    }
}
