package com.unilearn.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AiTutorRequest {

    @NotBlank(message = "Question cannot be empty")
    private String question;

    // Optional: focus context on a specific week module
    private String weekId;

    // Optional recent conversation turns
    private List<ChatTurn> history = new ArrayList<>();

    @Data
    public static class ChatTurn {
        private String role; // "user" or "assistant"
        private String text;
    }
}
