package com.unilearn.controller;

import com.unilearn.dto.request.AiTutorRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.AiService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@PreAuthorize("hasAnyRole('STUDENT', 'TEACHER', 'ADMIN')")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/courses/{courseId}/tutor")
    public ResponseEntity<ApiResponse<Map<String, Object>>> askTutor(
            @PathVariable String courseId,
            @Valid @RequestBody AiTutorRequest request,
            @AuthenticationPrincipal UserDetailsImpl user) {
        Map<String, Object> result = aiService.askCourseTutor(courseId, request, user);
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
