package com.unilearn.controller;

import com.unilearn.dto.request.CommentRequest;
import com.unilearn.dto.request.ReplyRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.model.LessonComment;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.LessonCommentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class LessonCommentController {

    @Autowired
    private LessonCommentService commentService;

    // 1. Get comments for a specific module (Filtered strictly by role & privacy)
    @GetMapping("/courses/{courseId}/modules/{moduleId}/comments")
    public ResponseEntity<ApiResponse<List<LessonComment>>> getModuleComments(
            @PathVariable String courseId,
            @PathVariable String moduleId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<LessonComment> comments = commentService.getModuleComments(courseId, moduleId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(comments));
    }

    // 2. Student / User post a private inquiry for a module
    @PostMapping("/courses/{courseId}/modules/{moduleId}/comments")
    public ResponseEntity<ApiResponse<LessonComment>> createComment(
            @PathVariable String courseId,
            @PathVariable String moduleId,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        LessonComment created = commentService.createComment(courseId, moduleId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Inquiry submitted successfully", created));
    }

    // 3. Reply to an inquiry (Professor reply or follow-up)
    @PostMapping("/courses/{courseId}/comments/{commentId}/replies")
    public ResponseEntity<ApiResponse<LessonComment>> addReply(
            @PathVariable String courseId,
            @PathVariable String commentId,
            @Valid @RequestBody ReplyRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        LessonComment updated = commentService.addReply(commentId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Reply posted successfully", updated));
    }

    // 4. Delete an inquiry
    @DeleteMapping("/courses/{courseId}/comments/{commentId}")
    public ResponseEntity<ApiResponse<String>> deleteComment(
            @PathVariable String courseId,
            @PathVariable String commentId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        commentService.deleteComment(commentId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Inquiry deleted successfully", commentId));
    }

    // 5. Professor: Course Inbox (All questions from all modules in this course)
    @GetMapping("/teacher/courses/{courseId}/inbox")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LessonComment>>> getCourseInbox(
            @PathVariable String courseId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<LessonComment> inbox = commentService.getCourseInbox(courseId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(inbox));
    }
}
