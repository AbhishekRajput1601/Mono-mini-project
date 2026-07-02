package com.company.expenseapproval.service;

import com.company.expenseapproval.dto.DepartmentBudgetRequest;
import com.company.expenseapproval.entity.DepartmentBudget;
import com.company.expenseapproval.exception.BusinessRuleException;
import com.company.expenseapproval.exception.ResourceNotFoundException;
import com.company.expenseapproval.repository.DepartmentBudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DepartmentBudgetService {

    private final DepartmentBudgetRepository budgetRepository;

    @Transactional
    public DepartmentBudget createBudget(DepartmentBudgetRequest request) {
        boolean exists = budgetRepository.existsByDepartmentAndBudgetMonthAndBudgetYear(
                request.getDepartment(), request.getBudgetMonth(), request.getBudgetYear());

        if (exists) {
            throw new BusinessRuleException(
                    "A budget already exists for department '" + request.getDepartment() +
                    "' for " + request.getBudgetMonth() + "/" + request.getBudgetYear() +
                    ". Please update the existing budget instead.");
        }

        DepartmentBudget budget = DepartmentBudget.builder()
                .department(request.getDepartment())
                .budgetMonth(request.getBudgetMonth())
                .budgetYear(request.getBudgetYear())
                .budgetAmount(request.getBudgetAmount())
                .build();

        return budgetRepository.save(budget);
    }

    @Transactional
    public DepartmentBudget updateBudget(Long id, DepartmentBudgetRequest request) {
        DepartmentBudget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        // If department/month/year changed, ensure no duplicate is created
        boolean keyChanged = !budget.getDepartment().equalsIgnoreCase(request.getDepartment())
                || !budget.getBudgetMonth().equals(request.getBudgetMonth())
                || !budget.getBudgetYear().equals(request.getBudgetYear());

        if (keyChanged) {
            boolean exists = budgetRepository.existsByDepartmentAndBudgetMonthAndBudgetYear(
                    request.getDepartment(), request.getBudgetMonth(), request.getBudgetYear());
            if (exists) {
                throw new BusinessRuleException(
                        "A budget already exists for department '" + request.getDepartment() +
                        "' for " + request.getBudgetMonth() + "/" + request.getBudgetYear());
            }
        }

        budget.setDepartment(request.getDepartment());
        budget.setBudgetMonth(request.getBudgetMonth());
        budget.setBudgetYear(request.getBudgetYear());
        budget.setBudgetAmount(request.getBudgetAmount());

        return budgetRepository.save(budget);
    }

    public List<DepartmentBudget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    public List<DepartmentBudget> getBudgetsByMonthYear(Integer month, Integer year) {
        return budgetRepository.findByBudgetMonthAndBudgetYear(month, year);
    }

    public Optional<DepartmentBudget> getBudget(String department, Integer month, Integer year) {
        return budgetRepository.findByDepartmentAndBudgetMonthAndBudgetYear(department, month, year);
    }

    public void deleteBudget(Long id) {
        if (!budgetRepository.existsById(id)) {
            throw new ResourceNotFoundException("Budget not found with id: " + id);
        }
        budgetRepository.deleteById(id);
    }
}
