package com.em.em_backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;


@Entity
@Table(name = "vacations")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class Vacation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vacation_id")
    private Long vacationId;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @Column(name = "request_date")
    private LocalDate requestDate;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    private Long duration;

    @ManyToOne
    @JoinColumn(name = "employeeId")
    private Employee reviewedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private StatusEnum status;
}
