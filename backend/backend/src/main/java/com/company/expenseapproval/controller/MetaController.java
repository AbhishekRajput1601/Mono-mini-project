package com.company.expenseapproval.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Convenience endpoint that exposes static dropdown options
 * (departments and expense categories) for the frontend forms.
 */
@RestController
@RequestMapping("/api/meta")
public class MetaController {

    private static final List<String> DEPARTMENTS = List.of(
            "Finance", "Human Resources", "Engineering", "Sales", "Marketing", "Operations", "IT Support"
    );

    private static final List<String> CATEGORIES = List.of(
            "Travel", "Food & Meals", "Office Supplies", "Software & Tools",
            "Training", "Client Entertainment", "Utilities", "Miscellaneous"
    );

    @GetMapping("/options")
    public Map<String, List<String>> getOptions() {
        return Map.of(
                "departments", DEPARTMENTS,
                "categories", CATEGORIES
        );
    }
}
