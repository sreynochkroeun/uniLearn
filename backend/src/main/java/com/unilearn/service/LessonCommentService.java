package com.unilearn.service;

import com.unilearn.dto.request.CommentRequest;
import com.unilearn.dto.request.ReplyRequest;
import com.unilearn.exception.AppException;
import com.unilearn.model.CommentReply;
import com.unilearn.model.Course;
import com.unilearn.model.LessonComment;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.LessonCommentRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class LessonCommentService {

    @Autowired
    private LessonCommentRepository commentRepository;

    @Autowired
    private CourseRepository courseRepository;

    public List<LessonComment> getModuleComments(String courseId, String moduleId, UserDetailsImpl currentUser) {
        boolean isTeacherOrAdmin = currentUser != null && currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER") || a.getAuthority().equals("ROLE_ADMIN"));

        if (isTeacherOrAdmin) {
            return commentRepository.findByCourseIdAndModuleIdOrderByCreatedAtDesc(courseId, moduleId);
        } else if (currentUser != null) {
            // STRICT PRIVACY: Student can ONLY retrieve their own inquiries
            return commentRepository.findByCourseIdAndModuleIdAndStudentIdOrderByCreatedAtDesc(
                    courseId, moduleId, currentUser.getId()
            );
        } else {
            return new ArrayList<>();
        }
    }

    public LessonComment createComment(String courseId, String moduleId, CommentRequest request, UserDetailsImpl currentUser) {
        courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found with id: " + courseId));

        LessonComment comment = LessonComment.builder()
                .id(UUID.randomUUID().toString())
                .courseId(courseId)
                .moduleId(moduleId)
                .weekNumber(request.getWeekNumber())
                .studentId(currentUser.getId())
                .studentName(currentUser.getName())
                .studentEmail(currentUser.getEmail())
                .content(request.getContent().trim())
                .status("PENDING")
                .replies(new ArrayList<>())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return commentRepository.save(comment);
    }

    public LessonComment addReply(String commentId, ReplyRequest request, UserDetailsImpl currentUser) {
        LessonComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new AppException("Comment not found with id: " + commentId));

        boolean isTeacherOrAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER") || a.getAuthority().equals("ROLE_ADMIN"));

        // Only the student author or a teacher/admin can reply to this thread
        if (!isTeacherOrAdmin && !comment.getStudentId().equals(currentUser.getId())) {
            throw new AppException("Access denied: You cannot view or reply to this private inquiry.");
        }

        String primaryRole = currentUser.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .findFirst()
                .orElse("ROLE_STUDENT");

        CommentReply reply = CommentReply.builder()
                .id(UUID.randomUUID().toString())
                .authorId(currentUser.getId())
                .authorName(currentUser.getName())
                .authorEmail(currentUser.getEmail())
                .authorRole(primaryRole)
                .content(request.getContent().trim())
                .createdAt(LocalDateTime.now())
                .build();

        if (comment.getReplies() == null) {
            comment.setReplies(new ArrayList<>());
        }
        comment.getReplies().add(reply);

        // If replied by teacher/admin, mark as ANSWERED
        if (isTeacherOrAdmin) {
            comment.setStatus("ANSWERED");
        }
        comment.setUpdatedAt(LocalDateTime.now());

        return commentRepository.save(comment);
    }

    public void deleteComment(String commentId, UserDetailsImpl currentUser) {
        LessonComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new AppException("Comment not found with id: " + commentId));

        boolean isTeacherOrAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER") || a.getAuthority().equals("ROLE_ADMIN"));

        if (!isTeacherOrAdmin && !comment.getStudentId().equals(currentUser.getId())) {
            throw new AppException("Access denied: You cannot delete this inquiry.");
        }

        commentRepository.delete(comment);
    }

    public List<LessonComment> getCourseInbox(String courseId, UserDetailsImpl currentUser) {
        boolean isTeacherOrAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER") || a.getAuthority().equals("ROLE_ADMIN"));

        if (!isTeacherOrAdmin) {
            throw new AppException("Access denied: Only instructors can view the course inbox.");
        }

        return commentRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
    }
}
