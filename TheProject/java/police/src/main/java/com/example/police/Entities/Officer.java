package com.example.police.Entities;

import jakarta.persistence.*;
import lombok.*;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString
@EqualsAndHashCode
@Entity
@Table(name = "officers")
public class Officer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String badgeNumber; // מספר אישי של השוטר

    @Column(nullable = false)
    private String name; // שם השוטר

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;//דרגת שוטר
    @Column(nullable = false)
    private boolean isOnShift; // האם השוטר במשמרת

    @Column(nullable = false, unique = true)
    private String idNumber; // תעודת זהות של השוטר

    //-------------------------------------------------------------------------------------------------
    //בבדיקה של הלוגין - הבדיקה תהיה ע"י הכנסת שם שוטר + מספר אישי ובהתאם לדרגה שלו תהיה לו הרשאה מתאימה
    //--------------------------------------------------------------------------------------------------
}

