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
public class CourseModule {
    private String id; // UUID
    private int weekNumber; // 1, 2, 3...
    private String title; // "Week 1: Introduction to ..."
    private String description;
    @Builder.Default
    private boolean unlocked = true;
    @Builder.Default
    private List<CourseMaterial> materials = new ArrayList<>();
    @Builder.Default
    private List<Quiz> quizzes = new ArrayList<>();
}
