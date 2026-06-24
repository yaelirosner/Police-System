package com.example.police.repositories;

import com.example.police.Entities.Officer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OfficerRepo extends JpaRepository<Officer, Long> {

    // חיפוש שוטרים במשמרת
    List<Officer> findByIsOnShift(boolean isOnShift);

    // חיפוש שוטר לפי תעודת זהות
    Optional<Officer> findByIdNumber(String idNumber);

    // חיפוש שוטר לפי מספר אישי
    Optional<Officer> findByBadgeNumber(String badgeNumber);
    // חיפוש שוטר לפי שם
    Optional<Officer> findByName(String name);


}
