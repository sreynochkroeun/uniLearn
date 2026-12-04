package com.unilearn.controller;

import com.unilearn.dto.request.CourseRequest;
import com.unilearn.dto.request.ExamRequest;
import com.unilearn.dto.request.ModuleRequest;
import com.unilearn.dto.request.QuizRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.model.Course;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CourseController {

    @Autowired
    private CourseService courseService;

    // 1. Public / Student: Browse published courses
    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<Course>>> getPublishedCourses(
            @RequestParam(required = false) String search) {
        List<Course> courses = courseService.getPublishedCourses(search);
        return ResponseEntity.ok(ApiResponse.success(courses));
    }

    // 2. View Course Detail (Includes weekly syllabus, materials & quizzes)
    @GetMapping("/courses/{id}")
    public ResponseEntity<ApiResponse<Course>> getCourseDetail(@PathVariable String id) {
        Course course = courseService.getCourseById(id);
        return ResponseEntity.ok(ApiResponse.success(course));
    }

    // 3. Teacher: Get my created courses
    @GetMapping("/teacher/courses")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<Course>>> getTeacherCourses(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<Course> courses = courseService.getTeacherCourses(currentUser);
        return ResponseEntity.ok(ApiResponse.success(courses));
    }

    // 4. Teacher: Create new course
    @PostMapping("/teacher/courses")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> createCourse(
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course created = courseService.createCourse(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course created successfully", created));
    }

    // 5. Teacher: Update course info
    @PutMapping("/teacher/courses/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updateCourse(
            @PathVariable String id,
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.updateCourse(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course updated successfully", updated));
    }

    // 6. Teacher: Add weekly module
    @PostMapping("/teacher/courses/{id}/modules")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> addModule(
            @PathVariable String id,
            @Valid @RequestBody ModuleRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.addModule(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Module added successfully", updated));
    }

    // 7. Teacher: Upload material (slides PDF) to weekly module
    @PostMapping("/teacher/courses/{id}/modules/{moduleId}/material")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> uploadMaterial(
            @PathVariable String id,
            @PathVariable String moduleId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.uploadMaterial(id, moduleId, file, title, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Material uploaded successfully", updated));
    }

    // 8. Teacher: Add auto-graded quiz (QCM / Fill-in-the-blank)
    @PostMapping("/teacher/courses/{id}/modules/{moduleId}/quiz")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> addQuiz(
            @PathVariable String id,
            @PathVariable String moduleId,
            @Valid @RequestBody QuizRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.addOrUpdateQuiz(id, moduleId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Quiz created successfully", updated));
    }

    // 8a. Teacher: Update existing quiz
    @PutMapping("/teacher/courses/{id}/modules/{moduleId}/quizzes/{quizId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updateQuiz(
            @PathVariable String id,
            @PathVariable String moduleId,
            @PathVariable String quizId,
            @Valid @RequestBody QuizRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.updateQuiz(id, moduleId, quizId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Quiz updated successfully", updated));
    }

    // 8b. Teacher: Update weekly module
    @PutMapping("/teacher/courses/{id}/modules/{moduleId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updateModule(
            @PathVariable String id,
            @PathVariable String moduleId,
            @Valid @RequestBody ModuleRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.updateModule(id, moduleId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Module updated successfully", updated));
    }

    // 8c. Teacher: Delete weekly module
    @DeleteMapping("/teacher/courses/{id}/modules/{moduleId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> deleteModule(
            @PathVariable String id,
            @PathVariable String moduleId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.deleteModule(id, moduleId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Module deleted successfully", updated));
    }

    // 8d. Teacher: Delete material
    @DeleteMapping("/teacher/courses/{id}/modules/{moduleId}/materials/{materialId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> deleteMaterial(
            @PathVariable String id,
            @PathVariable String moduleId,
            @PathVariable String materialId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.deleteMaterial(id, moduleId, materialId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Material deleted successfully", updated));
    }

    // 8e. Teacher: Delete quiz
    @DeleteMapping("/teacher/courses/{id}/modules/{moduleId}/quizzes/{quizId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> deleteQuiz(
            @PathVariable String id,
            @PathVariable String moduleId,
            @PathVariable String quizId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.deleteQuiz(id, moduleId, quizId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Quiz deleted successfully", updated));
    }

    // 9. Teacher: Toggle Draft / Published status
    @PutMapping("/teacher/courses/{id}/publish")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> togglePublish(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.togglePublish(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course status updated", updated));
    }

    // 10. Teacher / Admin: Delete course
    @DeleteMapping("/teacher/courses/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteCourse(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        courseService.deleteCourse(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course deleted successfully", id));
    }

    // 11. Teacher: Get available faculty members
    @GetMapping("/teacher/courses/faculty")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<com.unilearn.dto.response.UserResponse>>> getAvailableFaculty() {
        List<com.unilearn.dto.response.UserResponse> faculty = courseService.getAvailableFaculty();
        return ResponseEntity.ok(ApiResponse.success(faculty));
    }

    // 12. Teacher: Add instructor to course
    @PostMapping("/teacher/courses/{id}/instructors")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> addInstructor(
            @PathVariable String id,
            @RequestBody java.util.Map<String, String> body,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        String instructorId = body.get("instructorId");
        if (instructorId == null || instructorId.isBlank()) {
            throw new com.unilearn.exception.AppException("Instructor ID is required.");
        }
        Course updated = courseService.addInstructor(id, instructorId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Instructor added to course successfully", updated));
    }

    // 13. Teacher: Remove instructor from course
    @DeleteMapping("/teacher/courses/{id}/instructors/{instructorId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> removeInstructor(
            @PathVariable String id,
            @PathVariable String instructorId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.removeInstructor(id, instructorId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Instructor removed from course successfully", updated));
    }

    // 14. Teacher: Get enrolled students for a course
    @GetMapping("/teacher/courses/{id}/students")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<com.unilearn.dto.response.EnrolledStudentResponse>>> getCourseStudents(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<com.unilearn.dto.response.EnrolledStudentResponse> students = courseService.getEnrolledStudents(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(students));
    }

    // 15. Teacher: Toggle week lock / unlock
    @PutMapping("/teacher/courses/{id}/modules/{moduleId}/lock")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> toggleModuleLock(
            @PathVariable String id,
            @PathVariable String moduleId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.toggleModuleLock(id, moduleId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Week lock status updated", updated));
    }

    // 16. Teacher: Add course exam (e.g., Midterm / Final)
    @PostMapping("/teacher/courses/{id}/exams")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> addExam(
            @PathVariable String id,
            @Valid @RequestBody ExamRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.addExam(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Exam created successfully", updated));
    }

    // 17. Teacher: Update course exam (with automatic re-grading)
    @PutMapping("/teacher/courses/{id}/exams/{examId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updateExam(
            @PathVariable String id,
            @PathVariable String examId,
            @Valid @RequestBody ExamRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.updateExam(id, examId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Exam updated successfully", updated));
    }

    // 18. Teacher: Delete course exam
    @DeleteMapping("/teacher/courses/{id}/exams/{examId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Course>> deleteExam(
            @PathVariable String id,
            @PathVariable String examId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Course updated = courseService.deleteExam(id, examId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Exam deleted successfully", updated));
    }
}
