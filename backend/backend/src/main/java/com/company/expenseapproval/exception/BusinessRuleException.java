package com.company.expenseapproval.exception;

/**
 * Thrown when a request is well-formed but violates a business rule,
 * e.g. approving a claim that would exceed the department budget,
 * or creating a duplicate department budget for the same month/year.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
