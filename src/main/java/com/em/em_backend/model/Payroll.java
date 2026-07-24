package com.em.em_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;



@Entity
@Table(
        name = "payrolls",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_payroll_employee_month",
                        columnNames = {"employee_id", "payroll_month"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class Payroll {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        @Column(name = "payroll_id")
        private Long payrollId;

        @ManyToOne
        @JoinColumn(name = "employee_id",nullable = false)
        private Employee employee;

        @Column(name = "payroll_month",nullable = false)
        private LocalDate payrollMonth;

        @Column(name = "hourly_rate",nullable = false, precision = 10, scale = 2)
        private BigDecimal hourlyRate;

        @Column(name = "worked_hours",nullable = false, precision = 6, scale = 2)
        private BigDecimal workedHours;

        @Column(name = "gross_wage", nullable = false, precision = 10, scale = 2)
        private BigDecimal grossWage;

        @Enumerated(EnumType.STRING)
        @Column(name = "tax_class", nullable = false)
        private TaxClass taxClass;

        @Column(name = "net_wage", nullable = false, precision = 10, scale = 2)
        private BigDecimal netWage;

        @Column(name = "created_at", nullable = false)
        private LocalDateTime createdAt;
}
