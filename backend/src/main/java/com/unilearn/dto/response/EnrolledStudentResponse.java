package com.unilearn.dto.response;

import com.unilearn.model.QuizResult;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnrolledStudentResponse {
    private String studentId;
    private String institutionalId;
    private String name;
    private String email;
    private String avatarUrl;
    private double progressPercent;
    private int completedItemsCount;
    private int quizzesCompleted;
    private List<QuizResult> quizResults;
    private List<QuizResult> examResults;
    private LocalDateTime enrolledAt;
}
