package com.unilearn.dto.request;

import lombok.Data;

import java.util.HashMap;
import java.util.Map;

@Data
public class QuizSubmitRequest {
    // Map of questionId -> student's answer (Option index for QCM e.g. "0", "1"; or typed word for FILL_BLANK)
    private Map<String, String> answers = new HashMap<>();
}
