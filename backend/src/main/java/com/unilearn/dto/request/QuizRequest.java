package com.unilearn.dto.request;

import com.unilearn.model.Question;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class QuizRequest {
    @NotBlank(message = "Quiz title is required")
    private String title;

    private String description;

    private int durationMinutes = 15;

    private List<Question> questions = new ArrayList<>();
}
