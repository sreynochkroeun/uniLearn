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
public class CourseMaterial {
    private String id; // UUID
    private String title;
    private String fileUrl; // Path accessible via WebMvc /uploads/materials/...
    private String originalFileName;
    private String fileType; // pdf, pptx, docx
    private long fileSize;
    @Builder.Default
    private LocalDateTime uploadedAt = LocalDateTime.now();
}
