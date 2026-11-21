package com.unilearn.repository;

import com.unilearn.model.LessonComment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LessonCommentRepository extends MongoRepository<LessonComment, String> {
    // For Professor/Admin: All comments for this module
    List<LessonComment> findByCourseIdAndModuleIdOrderByCreatedAtDesc(String courseId, String moduleId);

    // For Student: STRICT PRIVACY - only their own comments
    List<LessonComment> findByCourseIdAndModuleIdAndStudentIdOrderByCreatedAtDesc(
            String courseId, String moduleId, String studentId
    );

    // For Professor's course-wide inbox
    List<LessonComment> findByCourseIdOrderByCreatedAtDesc(String courseId);

    long countByCourseIdAndStatus(String courseId, String status);
}
