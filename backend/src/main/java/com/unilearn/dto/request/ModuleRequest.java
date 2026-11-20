package com.unilearn.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ModuleRequest {
    private int weekNumber;

    @NotBlank(message = "Module title is required")
    private String title;

    private String description;
}
