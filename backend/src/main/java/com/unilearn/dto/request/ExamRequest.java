package com.unilearn.dto.request;

import com.unilearn.model.Question;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class ExamRequest {
    private String type = "MIDTERM";

    @NotBlank(message = "Exam title is required")
    private String title;

    private String description;
    private int durationMinutes = 45;
    private Double requiredProgressPercent;
    private List<Question> questions;
}
