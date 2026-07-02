package com.company.expenseapproval.dto;

import com.company.expenseapproval.entity.ClaimStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ClaimReviewRequest {

    @NotNull(message = "Decision (APPROVED or REJECTED) is required")
    private ClaimStatus decision;

    private String reviewRemark;
}
