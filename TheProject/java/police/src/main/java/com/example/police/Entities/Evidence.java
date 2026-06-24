package com.example.police.Entities;


import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString
@EqualsAndHashCode
@Entity
@Table(name = "evidence")
public class Evidence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) // הרבה ראיות לכל ארוע
    @JoinColumn(name = "incident_id", referencedColumnName = "id")
    @JsonBackReference  //
    private Incident incident; // קישור לאירוע (כל ראיה מקושרת לאירוע)

    private String description; // תיאור הראיה

    private String mediaUrl; // קישור לתמונה או קובץ מהזירה
}
