package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "lesson_comments")
public class LessonComment {
    @Id
    private String id;
    private String courseId;
    private String moduleId;
    private int weekNumber;

    // Student author (Private: only this student and instructors can see)
    private String studentId;
    private String studentName;
    private String studentEmail;

    private String content;

    @Builder.Default
    private String status = "PENDING"; // PENDING, ANSWERED

    @Builder.Default
    private List<CommentReply> replies = new ArrayList<>();

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
