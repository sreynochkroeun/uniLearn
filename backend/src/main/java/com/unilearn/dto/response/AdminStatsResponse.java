package com.unilearn.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsResponse {
    private long totalUsers;
    private long studentCount;
    private long teacherCount;
    private long adminCount;
    private long courseCount;
    private long enrollmentCount;
}
