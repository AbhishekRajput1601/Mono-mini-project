package com.company.expenseapproval.service;

import com.company.expenseapproval.dto.ClaimReviewRequest;
import com.company.expenseapproval.dto.ExpenseClaimRequest;
import com.company.expenseapproval.entity.ClaimStatus;
import com.company.expenseapproval.entity.DepartmentBudget;
import com.company.expenseapproval.entity.ExpenseClaim;
import com.company.expenseapproval.exception.BusinessRuleException;
import com.company.expenseapproval.exception.ResourceNotFoundException;
import com.company.expenseapproval.repository.DepartmentBudgetRepository;
import com.company.expenseapproval.repository.ExpenseClaimRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseClaimService {

    private final ExpenseClaimRepository claimRepository;
    private final DepartmentBudgetRepository budgetRepository;

    @Transactional
    public ExpenseClaim submitClaim(ExpenseClaimRequest request) {
        ExpenseClaim claim = ExpenseClaim.builder()
                .employeeName(request.getEmployeeName())
                .department(request.getDepartment())
                .expenseCategory(request.getExpenseCategory())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .description(request.getDescription())
                .status(ClaimStatus.PENDING)
                .build();

        return claimRepository.save(claim);
    }

    /**
     * FR-2 / FR-4: Approve or reject a pending claim.
     * A claim can only be approved or rejected while it is PENDING.
     * On approval, the department's monthly budget must not be exceeded.
     */
    @Transactional
    public ExpenseClaim reviewClaim(Long claimId, ClaimReviewRequest request) {
        ExpenseClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense claim not found with id: " + claimId));

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new BusinessRuleException(
                    "Only pending claims can be approved or rejected. Current status: " + claim.getStatus());
        }

        if (request.getDecision() == ClaimStatus.PENDING) {
            throw new BusinessRuleException("Decision must be either APPROVED or REJECTED.");
        }

        if (request.getDecision() == ClaimStatus.APPROVED) {
            DepartmentBudget budget = budgetRepository
                    .findByDepartmentAndBudgetMonthAndBudgetYear(
                            claim.getDepartment(), claim.getClaimMonth(), claim.getClaimYear())
                    .orElseThrow(() -> new BusinessRuleException(
                            "No budget has been defined for department '" + claim.getDepartment() +
                            "' for " + claim.getClaimMonth() + "/" + claim.getClaimYear() +
                            ". Please set a budget before approving claims."));

            BigDecimal alreadyApproved = claimRepository.sumAmountByDepartmentAndMonthYearAndStatus(
                    claim.getDepartment(), claim.getClaimMonth(), claim.getClaimYear(), ClaimStatus.APPROVED);

            BigDecimal projectedTotal = alreadyApproved.add(claim.getAmount());

            if (projectedTotal.compareTo(budget.getBudgetAmount()) > 0) {
                BigDecimal remaining = budget.getBudgetAmount().subtract(alreadyApproved);
                throw new BusinessRuleException(
                        "Approval denied: this would exceed the monthly budget for '" + claim.getDepartment() +
                        "'. Remaining budget: " + remaining + ", claim amount: " + claim.getAmount());
            }
        }

        claim.setStatus(request.getDecision());
        claim.setReviewRemark(request.getReviewRemark());
        claim.setReviewedAt(LocalDateTime.now());

        return claimRepository.save(claim);
    }

    public ExpenseClaim getClaimById(Long id) {
        return claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense claim not found with id: " + id));
    }

    /**
     * FR-5: Filterable claim listing by department, month, year, status, and category.
     */
    public List<ExpenseClaim> filterClaims(String department, Integer month, Integer year,
                                            ClaimStatus status, String category) {
        Specification<ExpenseClaim> spec = (root, query, cb) -> {
            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();

            if (department != null && !department.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("department")), department.toLowerCase()));
            }
            if (month != null) {
                predicates.add(cb.equal(root.get("claimMonth"), month));
            }
            if (year != null) {
                predicates.add(cb.equal(root.get("claimYear"), year));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("expenseCategory")), category.toLowerCase()));
            }

            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        return claimRepository.findAll(spec,
                org.springframework.data.domain.Sort.by(
                        org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public List<ExpenseClaim> getAllClaims() {
        return claimRepository.findAll();
    }
}
