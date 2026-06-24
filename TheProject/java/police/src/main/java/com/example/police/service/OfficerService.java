package com.example.police.service;

import com.example.police.Entities.Officer;
import com.example.police.Entities.Role;
import com.example.police.repositories.OfficerRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OfficerService {

    @Autowired
    private OfficerRepo officerRepo;

    // קבלת רשימה של שוטרים במשמרת
    public List<Officer> getOfficersOnShift() {
        return officerRepo.findByIsOnShift(true);
    }

    // קבלת כל אנשי הסגל ללא קשר לסטטוס המשמרת
    public List<Officer> getAllOfficers() {
        return officerRepo.findAll();
    }
    // הוספת שוטר חדש
    public Officer addOfficer(Officer officer) {

        if (officerRepo.findByBadgeNumber(officer.getBadgeNumber()).isPresent()) {
            throw new RuntimeException("שוטר עם מספר אישי זה כבר קיים");
        }


        if (officerRepo.findByIdNumber(officer.getIdNumber()).isPresent()) {
            throw new RuntimeException("שוטר עם תעודת זהות זו כבר קיים");
        }

        if (officer.getRole() == null) {
            throw new RuntimeException("Role is required");
        }

        return officerRepo.save(officer);
    }

    // עדכון סטטוס משמרת של שוטר
    public Officer updateOfficerShiftByBadgeNumber(String badgeNumber, boolean isOnShift) {

        Officer officer = officerRepo.findByBadgeNumber(badgeNumber)
                .orElseThrow(() -> new RuntimeException("שוטר לא נמצא"));

        officer.setOnShift(isOnShift);

        return officerRepo.save(officer);
    }


}
