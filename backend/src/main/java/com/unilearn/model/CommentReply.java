package com.unilearn.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentReply {
    private String id;
    private String authorId;
    private String authorName;
    private String authorEmail;
    private String authorRole; // ROLE_TEACHER, ROLE_ADMIN, ROLE_STUDENT
    private String content;
    private LocalDateTime createdAt;
}
