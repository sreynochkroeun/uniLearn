package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseExam {
    private String id; // UUID
    @Builder.Default
    private String type = "MIDTERM"; // MIDTERM or FINAL
    private String title;
    private String description;
    @Builder.Default
    private int durationMinutes = 45;
    @Builder.Default
    private double requiredProgressPercent = 60.0;
    @Builder.Default
    private List<Question> questions = new ArrayList<>();
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
