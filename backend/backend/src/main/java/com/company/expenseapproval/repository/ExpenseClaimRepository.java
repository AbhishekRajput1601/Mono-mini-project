package com.company.expenseapproval.repository;

import com.company.expenseapproval.entity.ClaimStatus;
import com.company.expenseapproval.entity.ExpenseClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.math.BigDecimal;
import java.util.List;

public interface ExpenseClaimRepository extends JpaRepository<ExpenseClaim, Long>,
        JpaSpecificationExecutor<ExpenseClaim> {

    List<ExpenseClaim> findByDepartmentAndClaimMonthAndClaimYearAndStatus(
            String department, Integer month, Integer year, ClaimStatus status);

    List<ExpenseClaim> findByDepartmentAndClaimMonthAndClaimYear(
            String department, Integer month, Integer year);

    @org.springframework.data.jpa.repository.Query(
        "select coalesce(sum(e.amount), 0) from ExpenseClaim e " +
        "where e.department = :department and e.claimMonth = :month " +
        "and e.claimYear = :year and e.status = :status"
    )
    BigDecimal sumAmountByDepartmentAndMonthYearAndStatus(
            String department, Integer month, Integer year, ClaimStatus status);

    long countByDepartmentAndClaimMonthAndClaimYearAndStatus(
            String department, Integer month, Integer year, ClaimStatus status);
}
