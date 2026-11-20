package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizResult {
    private String quizId;
    private String quizTitle;
    private int score;
    private int totalPoints;
    private double percentage;
    @Builder.Default
    private Map<String, String> studentAnswers = new HashMap<>(); // questionId -> submitted answer
    @Builder.Default
    private LocalDateTime completedAt = LocalDateTime.now();
}
