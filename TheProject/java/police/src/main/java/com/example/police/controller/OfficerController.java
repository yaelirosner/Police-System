package com.example.police.controller;

import com.example.police.Entities.Officer;
import com.example.police.service.OfficerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/officers")
public class OfficerController {

    @Autowired
    private OfficerService officerService;


//מחזיר את כל השוטרים במשמרת
    //עובד
    @GetMapping("/on-shift")
    public ResponseEntity<List<Officer>> getOnShift() {

        List<Officer> officers = officerService.getOfficersOnShift();

        if (officers.isEmpty()) {
            return ResponseEntity.noContent().build(); // 204
        }

        return ResponseEntity.ok(officers);
    }


    // הוספת שוטר חדש
    //עובד
    @PostMapping("/add")
    public ResponseEntity<String> addOfficer(@RequestBody Officer officer) {
        officerService.addOfficer(officer);
        return ResponseEntity.ok("Officer added successfully");
    }
    //החזרת כל השוטרים
    @GetMapping("/all")
    public ResponseEntity<List<Officer>> getAllOfficers() {
        List<Officer> officers = officerService.getAllOfficers();
        if (officers.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(officers);
    }
    // עדכון סטטוס משמרת
    //עובד
    @PutMapping("/shift/{badgeNumber}")
    public ResponseEntity<Officer> updateShiftByBadgeNumber(
            @PathVariable String badgeNumber,
            @RequestParam boolean isOnShift) {

        Officer updated = officerService
                .updateOfficerShiftByBadgeNumber(badgeNumber, isOnShift);

        return ResponseEntity.ok(updated);
    }

}
