package com.company.expenseapproval.controller;

import com.company.expenseapproval.dto.ClaimReviewRequest;
import com.company.expenseapproval.dto.ExpenseClaimRequest;
import com.company.expenseapproval.entity.ClaimStatus;
import com.company.expenseapproval.entity.ExpenseClaim;
import com.company.expenseapproval.service.ExpenseClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ExpenseClaimController {

    private final ExpenseClaimService claimService;

    // FR-1: Submit an expense claim
    @PostMapping
    public ResponseEntity<ExpenseClaim> submitClaim(@Valid @RequestBody ExpenseClaimRequest request) {
        ExpenseClaim claim = claimService.submitClaim(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(claim);
    }

    // FR-5: List / filter claims
    @GetMapping
    public ResponseEntity<List<ExpenseClaim>> getClaims(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) ClaimStatus status,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(claimService.filterClaims(department, month, year, status, category));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExpenseClaim> getClaim(@PathVariable Long id) {
        return ResponseEntity.ok(claimService.getClaimById(id));
    }

    // FR-2 / FR-4: Approve or reject a pending claim (budget-controlled)
    @PatchMapping("/{id}/review")
    public ResponseEntity<ExpenseClaim> reviewClaim(@PathVariable Long id,
                                                      @Valid @RequestBody ClaimReviewRequest request) {
        return ResponseEntity.ok(claimService.reviewClaim(id, request));
    }
}
