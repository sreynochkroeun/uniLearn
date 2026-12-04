package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "enrollments")
@CompoundIndex(name = "user_course_idx", def = "{'studentId': 1, 'courseId': 1}", unique = true)
public class Enrollment {

    @Id
    private String id;

    private String studentId;
    private String studentName;
    private String studentEmail;

    private String courseId;
    private String courseCode;
    private String courseTitle;

    @Builder.Default
    private double progressPercent = 0.0;

    @Builder.Default
    private Set<String> completedItemIds = new HashSet<>(); // IDs of read materials / completed quizzes

    @Builder.Default
    private List<QuizResult> quizResults = new ArrayList<>();

    @Builder.Default
    private List<QuizResult> examResults = new ArrayList<>();

    @CreatedDate
    @Builder.Default
    private LocalDateTime enrolledAt = LocalDateTime.now();
}
