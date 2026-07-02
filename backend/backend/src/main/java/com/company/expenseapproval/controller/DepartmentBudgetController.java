package com.company.expenseapproval.controller;

import com.company.expenseapproval.dto.DepartmentBudgetRequest;
import com.company.expenseapproval.entity.DepartmentBudget;
import com.company.expenseapproval.service.DepartmentBudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class DepartmentBudgetController {

    private final DepartmentBudgetService budgetService;

    // FR-3: Create monthly department budget
    @PostMapping
    public ResponseEntity<DepartmentBudget> createBudget(@Valid @RequestBody DepartmentBudgetRequest request) {
        DepartmentBudget budget = budgetService.createBudget(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(budget);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DepartmentBudget> updateBudget(@PathVariable Long id,
                                                           @Valid @RequestBody DepartmentBudgetRequest request) {
        return ResponseEntity.ok(budgetService.updateBudget(id, request));
    }

    @GetMapping
    public ResponseEntity<List<DepartmentBudget>> getAllBudgets(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        if (month != null && year != null) {
            return ResponseEntity.ok(budgetService.getBudgetsByMonthYear(month, year));
        }
        return ResponseEntity.ok(budgetService.getAllBudgets());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(id);
        return ResponseEntity.noContent().build();
    }
}
