package com.unilearn.controller;

import com.unilearn.dto.request.CourseRequest;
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
}
