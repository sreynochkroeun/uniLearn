package com.unilearn.dto.request;

import com.unilearn.model.CourseStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CourseRequest {
    @NotBlank(message = "Course code is required (e.g. IT3080)")
    private String code;

    @NotBlank(message = "Course title is required")
    private String title;

    private String description;

    private int credits = 3;

    private String semester = "20261";

    private Integer totalWeeks;

    private CourseStatus status = CourseStatus.DRAFT;
}
