package com.company.expenseapproval.controller;

import com.company.expenseapproval.dto.MonthlySummaryResponse;
import com.company.expenseapproval.service.SummaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/summary")
@RequiredArgsConstructor
public class SummaryController {

    private final SummaryService summaryService;

    // FR-6: Monthly financial summary for a department
    @GetMapping
    public MonthlySummaryResponse getSummary(@RequestParam String department,
                                              @RequestParam Integer month,
                                              @RequestParam Integer year) {
        return summaryService.getMonthlySummary(department, month, year);
    }
}
