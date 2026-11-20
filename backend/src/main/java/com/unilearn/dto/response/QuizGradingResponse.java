package com.unilearn.dto.response;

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
public class QuizGradingResponse {
    private String quizId;
    private String quizTitle;
    private int score;
    private int totalPoints;
    private double percentage;
    private boolean passed;
    private double newCourseProgressPercent;

    @Builder.Default
    private List<QuestionFeedback> feedback = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionFeedback {
        private String questionId;
        private String prompt;
        private String studentAnswer;
        private String correctAnswer;
        private boolean isCorrect;
        private int pointsAwarded;
        private String explanation;
    }
}
