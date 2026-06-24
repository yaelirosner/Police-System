package com.example.police.Entities;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString(exclude = "incidents") // מניעת לולאה ב-ToString
@EqualsAndHashCode(exclude = "incidents")
@Entity
@Table(name = "patrol_cars")
public class PatrolCar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String carNumber;

    @Column(nullable = false)
    private String callSign;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PatrolCarStatus status;

    private double latitude;
    private double longitude;
    private String address;

    // mappedBy חייב להיות זהה לשם המשתנה בתוך מחלקת Incident
    @OneToMany(mappedBy = "patrolCar")
    @JsonManagedReference // מאפשר להציג את האירועים בתוך הניידת ב-JSON
    private List<Incident> incidents;
}