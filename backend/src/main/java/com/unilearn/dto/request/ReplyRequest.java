package com.unilearn.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReplyRequest {
    @NotBlank(message = "Reply content cannot be blank")
    private String content;
}
