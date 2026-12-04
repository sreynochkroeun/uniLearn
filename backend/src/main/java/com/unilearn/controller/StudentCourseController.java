package com.unilearn.controller;

import com.unilearn.dto.request.QuizSubmitRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.dto.response.QuizGradingResponse;
import com.unilearn.model.Enrollment;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
public class StudentCourseController {

    @Autowired
    private EnrollmentService enrollmentService;

    // 1. Enroll in course
    @PostMapping("/courses/{courseId}/enroll")
    public ResponseEntity<ApiResponse<Enrollment>> enrollCourse(
            @PathVariable String courseId,
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        Enrollment enrollment = enrollmentService.enrollStudent(courseId, studentUser);
        return ResponseEntity.ok(ApiResponse.success("Successfully enrolled in course", enrollment));
    }

    // 2. Get my enrolled courses
    @GetMapping("/enrollments")
    public ResponseEntity<ApiResponse<List<Enrollment>>> getMyEnrollments(
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        List<Enrollment> enrollments = enrollmentService.getStudentEnrollments(studentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(enrollments));
    }

    // 3. Get my progress in a specific course
    @GetMapping("/courses/{courseId}/progress")
    public ResponseEntity<ApiResponse<Enrollment>> getCourseProgress(
            @PathVariable String courseId,
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        Enrollment enrollment = enrollmentService.getEnrollment(courseId, studentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(enrollment));
    }

    // 4. Mark study material as read
    @PostMapping("/courses/{courseId}/materials/{materialId}/read")
    public ResponseEntity<ApiResponse<Enrollment>> markMaterialRead(
            @PathVariable String courseId,
            @PathVariable String materialId,
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        Enrollment updated = enrollmentService.markMaterialRead(courseId, materialId, studentUser);
        return ResponseEntity.ok(ApiResponse.success("Material marked as completed", updated));
    }

    // 5. Submit Quiz & Instant Auto-Grading (QCM & Fill-in-the-blank)
    @PostMapping("/courses/{courseId}/quizzes/{quizId}/submit")
    public ResponseEntity<ApiResponse<QuizGradingResponse>> submitQuiz(
            @PathVariable String courseId,
            @PathVariable String quizId,
            @RequestBody QuizSubmitRequest request,
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        QuizGradingResponse response = enrollmentService.submitAndGradeQuiz(courseId, quizId, request, studentUser);
        return ResponseEntity.ok(ApiResponse.success("Quiz graded successfully", response));
    }

    // 6. Submit Exam (Midterm / Final) gated by required course completion %
    @PostMapping("/courses/{courseId}/exams/{examId}/submit")
    public ResponseEntity<ApiResponse<QuizGradingResponse>> submitExam(
            @PathVariable String courseId,
            @PathVariable String examId,
            @RequestBody QuizSubmitRequest request,
            @AuthenticationPrincipal UserDetailsImpl studentUser) {
        QuizGradingResponse response = enrollmentService.submitAndGradeExam(courseId, examId, request, studentUser);
        return ResponseEntity.ok(ApiResponse.success("Exam graded successfully", response));
    }
}
