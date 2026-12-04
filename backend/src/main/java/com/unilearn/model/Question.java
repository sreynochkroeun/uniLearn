package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Question {
    private String id; // UUID
    private QuestionType type; // QCM or FILL_BLANK
    private String prompt; // Question description / problem statement
    @Builder.Default
    private List<String> options = new ArrayList<>(); // Choices for QCM (e.g. A, B, C, D)
    private boolean allowMultiple; // false = single choice, true = multiple correct answers
    private Integer correctOptionIndex; // Index for single-answer QCM (0, 1, 2...)
    @Builder.Default
    private List<Integer> correctOptionIndices = new ArrayList<>(); // Indices for multi-answer QCM
    private String correctAnswer; // Text answer for FILL_BLANK (case-insensitive)
    private String explanation; // Explanation displayed after quiz submission
    @Builder.Default
    private int points = 1;
}
