package com.company.expenseapproval.repository;

import com.company.expenseapproval.entity.DepartmentBudget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentBudgetRepository extends JpaRepository<DepartmentBudget, Long> {

    Optional<DepartmentBudget> findByDepartmentAndBudgetMonthAndBudgetYear(
            String department, Integer month, Integer year);

    boolean existsByDepartmentAndBudgetMonthAndBudgetYear(
            String department, Integer month, Integer year);

    List<DepartmentBudget> findByBudgetMonthAndBudgetYear(Integer month, Integer year);
}
