package com.unilearn.service;

import com.unilearn.dto.request.CourseRequest;
import com.unilearn.dto.request.ModuleRequest;
import com.unilearn.dto.request.QuizRequest;
import com.unilearn.exception.AppException;
import com.unilearn.model.*;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.UserRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public Course createCourse(CourseRequest request, UserDetailsImpl currentUser) {
        if (courseRepository.existsByCode(request.getCode().trim().toUpperCase())) {
            throw new AppException("A course with code '" + request.getCode() + "' already exists.");
        }

        Course course = Course.builder()
                .code(request.getCode().trim().toUpperCase())
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .credits(request.getCredits() > 0 ? request.getCredits() : 3)
                .semester(request.getSemester() != null ? request.getSemester() : "20261")
                .teacherId(currentUser.getId())
                .teacherName(currentUser.getName())
                .teacherEmail(currentUser.getEmail())
                .status(request.getStatus() != null ? request.getStatus() : CourseStatus.DRAFT)
                .modules(new ArrayList<>())
                .enrolledCount(0)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return courseRepository.save(course);
    }

    public Course updateCourse(String courseId, CourseRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        course.setTitle(request.getTitle().trim());
        course.setDescription(request.getDescription());
        course.setCredits(request.getCredits());
        course.setSemester(request.getSemester());
        if (request.getStatus() != null) {
            course.setStatus(request.getStatus());
        }
        course.setUpdatedAt(LocalDateTime.now());

        return courseRepository.save(course);
    }

    public Course getCourseById(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found with id: " + courseId));
        enrichWithLatestTeacherNames(java.util.Collections.singletonList(course));
        return course;
    }

    public List<Course> getPublishedCourses(String search) {
        List<Course> courses;
        if (search != null && !search.trim().isEmpty()) {
            courses = courseRepository.findByTitleContainingIgnoreCaseOrCodeContainingIgnoreCase(
                    search.trim(), search.trim()
            ).stream().filter(c -> c.getStatus() == CourseStatus.PUBLISHED).toList();
        } else {
            courses = courseRepository.findByStatus(CourseStatus.PUBLISHED);
        }
        enrichWithLatestTeacherNames(courses);
        return courses;
    }

    private void enrichWithLatestTeacherNames(List<Course> courses) {
        for (Course c : courses) {
            if (c.getTeacherId() != null) {
                userRepository.findById(c.getTeacherId()).ifPresent(u -> {
                    c.setTeacherName(u.getName());
                    c.setTeacherEmail(u.getEmail());
                });
            }
        }
    }

    public List<Course> getTeacherCourses(UserDetailsImpl currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return courseRepository.findAll();
        }
        return courseRepository.findByTeacherId(currentUser.getId());
    }

    public Course addModule(String courseId, ModuleRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        int nextWeek = request.getWeekNumber() > 0 
                ? request.getWeekNumber() 
                : (course.getModules().size() + 1);

        CourseModule newModule = CourseModule.builder()
                .id(UUID.randomUUID().toString())
                .weekNumber(nextWeek)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .materials(new ArrayList<>())
                .quizzes(new ArrayList<>())
                .build();

        course.getModules().add(newModule);
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course uploadMaterial(String courseId, String moduleId, MultipartFile file, String title, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        String fileUrl = fileStorageService.saveMaterial(file);

        CourseMaterial material = CourseMaterial.builder()
                .id(UUID.randomUUID().toString())
                .title(title != null && !title.isBlank() ? title : file.getOriginalFilename())
                .fileUrl(fileUrl)
                .originalFileName(file.getOriginalFilename())
                .fileType(getFileExtension(file.getOriginalFilename()))
                .fileSize(file.getSize())
                .uploadedAt(LocalDateTime.now())
                .build();

        targetModule.getMaterials().add(material);
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course addOrUpdateQuiz(String courseId, String moduleId, QuizRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        // Prepare questions with IDs
        List<Question> preparedQuestions = new ArrayList<>();
        if (request.getQuestions() != null) {
            for (Question q : request.getQuestions()) {
                if (q.getId() == null || q.getId().isBlank()) {
                    q.setId(UUID.randomUUID().toString());
                }
                preparedQuestions.add(q);
            }
        }

        Quiz quiz = Quiz.builder()
                .id(UUID.randomUUID().toString())
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .durationMinutes(request.getDurationMinutes() > 0 ? request.getDurationMinutes() : 15)
                .questions(preparedQuestions)
                .build();

        targetModule.getQuizzes().add(quiz);
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course updateModule(String courseId, String moduleId, ModuleRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            targetModule.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            targetModule.setDescription(request.getDescription().trim());
        }
        if (request.getWeekNumber() > 0) {
            targetModule.setWeekNumber(request.getWeekNumber());
        }
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course deleteModule(String courseId, String moduleId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        if (course.getModules() != null) {
            course.getModules().removeIf(m -> m.getId().equals(moduleId));
        }
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course deleteMaterial(String courseId, String moduleId, String materialId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        if (targetModule.getMaterials() != null) {
            targetModule.getMaterials().removeIf(mat -> mat.getId().equals(materialId));
        }
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course deleteQuiz(String courseId, String moduleId, String quizId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        if (targetModule.getQuizzes() != null) {
            targetModule.getQuizzes().removeIf(q -> q.getId().equals(quizId));
        }
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course togglePublish(String courseId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        if (course.getStatus() == CourseStatus.PUBLISHED) {
            course.setStatus(CourseStatus.DRAFT);
        } else {
            course.setStatus(CourseStatus.PUBLISHED);
        }
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public void deleteCourse(String courseId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);
        courseRepository.delete(course);
    }

    private void validateTeacherOrAdminAccess(Course course, UserDetailsImpl currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin && !course.getTeacherId().equals(currentUser.getId())) {
            throw new AppException("Access denied: You are not authorized to modify this course.");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "unknown";
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }
}
