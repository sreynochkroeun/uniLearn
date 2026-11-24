package com.unilearn.repository;

import com.unilearn.model.Course;
import com.unilearn.model.CourseStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends MongoRepository<Course, String> {
    List<Course> findByStatus(CourseStatus status);
    List<Course> findByTeacherId(String teacherId);

    @org.springframework.data.mongodb.repository.Query("{ '$or': [ { 'teacherIds': ?0 }, { 'teacherId': ?0 } ] }")
    List<Course> findByAssignedTeacher(String teacherId);

    List<Course> findByTitleContainingIgnoreCaseOrCodeContainingIgnoreCase(String title, String code);
    boolean existsByCode(String code);
}
