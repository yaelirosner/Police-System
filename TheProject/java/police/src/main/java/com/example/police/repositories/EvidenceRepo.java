package com.example.police.repositories;

import com.example.police.Entities.Evidence;
import com.example.police.Entities.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvidenceRepo extends JpaRepository<Evidence, Long> {

    // חיפוש כל הראיות שקשורות לאירוע מסוים
    List<Evidence> findByIncident(Incident incident);

    // חיפוש לפי תיאור של הראיה
    List<Evidence> findByDescription(String description);
}
