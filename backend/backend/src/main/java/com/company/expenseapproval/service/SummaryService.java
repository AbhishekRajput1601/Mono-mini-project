package com.company.expenseapproval.service;

import com.company.expenseapproval.dto.MonthlySummaryResponse;
import com.company.expenseapproval.entity.ClaimStatus;
import com.company.expenseapproval.entity.DepartmentBudget;
import com.company.expenseapproval.repository.DepartmentBudgetRepository;
import com.company.expenseapproval.repository.ExpenseClaimRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * FR-6: Builds the monthly financial summary for a department.
 */
@Service
@RequiredArgsConstructor
public class SummaryService {

    private final ExpenseClaimRepository claimRepository;
    private final DepartmentBudgetRepository budgetRepository;

    public MonthlySummaryResponse getMonthlySummary(String department, Integer month, Integer year) {
        BigDecimal budgetAmount = budgetRepository
                .findByDepartmentAndBudgetMonthAndBudgetYear(department, month, year)
                .map(DepartmentBudget::getBudgetAmount)
                .orElse(BigDecimal.ZERO);

        BigDecimal totalApproved = claimRepository.sumAmountByDepartmentAndMonthYearAndStatus(
                department, month, year, ClaimStatus.APPROVED);
        BigDecimal totalPending = claimRepository.sumAmountByDepartmentAndMonthYearAndStatus(
                department, month, year, ClaimStatus.PENDING);

        long pendingCount = claimRepository.countByDepartmentAndClaimMonthAndClaimYearAndStatus(
                department, month, year, ClaimStatus.PENDING);
        long approvedCount = claimRepository.countByDepartmentAndClaimMonthAndClaimYearAndStatus(
                department, month, year, ClaimStatus.APPROVED);
        long rejectedCount = claimRepository.countByDepartmentAndClaimMonthAndClaimYearAndStatus(
                department, month, year, ClaimStatus.REJECTED);

        BigDecimal remaining = budgetAmount.subtract(totalApproved);

        return MonthlySummaryResponse.builder()
                .department(department)
                .month(month)
                .year(year)
                .monthlyBudget(budgetAmount)
                .totalApprovedExpense(totalApproved)
                .totalPendingExpense(totalPending)
                .remainingBudget(remaining)
                .pendingClaimsCount(pendingCount)
                .approvedClaimsCount(approvedCount)
                .rejectedClaimsCount(rejectedCount)
                .build();
    }
}
