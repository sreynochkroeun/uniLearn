package com.unilearn.dto.request;

import com.unilearn.model.Role;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateRoleRequest {
    @NotNull(message = "Target role is required (ROLE_STUDENT, ROLE_TEACHER, or ROLE_ADMIN)")
    private Role role;
}
