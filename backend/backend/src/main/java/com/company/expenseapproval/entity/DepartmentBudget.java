package com.company.expenseapproval.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(
    name = "department_budgets",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_department_month_year",
        columnNames = {"department", "budgetMonth", "budgetYear"}
    )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartmentBudget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private Integer budgetMonth;

    @Column(nullable = false)
    private Integer budgetYear;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal budgetAmount;
}
