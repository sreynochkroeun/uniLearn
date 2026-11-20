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
public class Quiz {
    private String id; // UUID
    private String title;
    private String description;
    @Builder.Default
    private int durationMinutes = 15;
    @Builder.Default
    private List<Question> questions = new ArrayList<>();
}
