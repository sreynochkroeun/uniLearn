package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "courses")
public class Course {

    @Id
    private String id;

    @Indexed
    private String code; // e.g. IT3080

    private String title; // e.g. Database Systems

    private String description;

    @Builder.Default
    private int credits = 3;

    @Builder.Default
    private String semester = "20261"; // Semester code

    private int totalWeeks;

    private String teacherId;

    private String teacherName;

    private String teacherEmail;

    @Builder.Default
    private List<String> teacherIds = new ArrayList<>();

    @Builder.Default
    private List<String> teacherNames = new ArrayList<>();

    @Builder.Default
    private List<String> teacherEmails = new ArrayList<>();

    @Builder.Default
    private List<String> teacherInstitutionalIds = new ArrayList<>();

    @Builder.Default
    private CourseStatus status = CourseStatus.DRAFT;

    @Builder.Default
    private List<CourseModule> modules = new ArrayList<>();

    @Builder.Default
    private List<CourseExam> exams = new ArrayList<>();

    @Builder.Default
    private int enrolledCount = 0;

    @CreatedDate
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @LastModifiedDate
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
}
