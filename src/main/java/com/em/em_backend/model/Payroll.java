package com.em.em_backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;



@Entity
@Table(name = "payrolls")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class Payroll {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        @Column(name = "payroll_id")
        private Long payrollId;

        @ManyToOne
        @JoinColumn(name = "employee_id")
        private Employee employee;

        @Column(name = "payroll_month")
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
