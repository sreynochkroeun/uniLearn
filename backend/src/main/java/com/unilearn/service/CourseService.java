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

        List<String> teacherIds = new ArrayList<>();
        teacherIds.add(currentUser.getId());
        List<String> teacherNames = new ArrayList<>();
        teacherNames.add(currentUser.getName());
        List<String> teacherEmails = new ArrayList<>();
        teacherEmails.add(currentUser.getEmail());
        List<String> teacherInstitutionalIds = new ArrayList<>();
        if (currentUser.getInstitutionalId() != null && !currentUser.getInstitutionalId().isBlank()) {
            teacherInstitutionalIds.add(currentUser.getInstitutionalId());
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
                .teacherIds(teacherIds)
                .teacherNames(teacherNames)
                .teacherEmails(teacherEmails)
                .teacherInstitutionalIds(teacherInstitutionalIds)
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
            if (c.getTeacherIds() == null || c.getTeacherIds().isEmpty()) {
                if (c.getTeacherId() != null) {
                    c.setTeacherIds(new ArrayList<>(java.util.List.of(c.getTeacherId())));
                    c.setTeacherNames(new ArrayList<>(java.util.List.of(c.getTeacherName() != null ? c.getTeacherName() : "Faculty Member")));
                    c.setTeacherEmails(new ArrayList<>(java.util.List.of(c.getTeacherEmail() != null ? c.getTeacherEmail() : "")));
                }
            }
            if (c.getTeacherIds() != null && !c.getTeacherIds().isEmpty()) {
                List<String> freshNames = new ArrayList<>();
                List<String> freshEmails = new ArrayList<>();
                List<String> freshInstIds = new ArrayList<>();
                for (String tId : c.getTeacherIds()) {
                    userRepository.findById(tId).ifPresentOrElse(
                            u -> {
                                freshNames.add(u.getName());
                                freshEmails.add(u.getEmail());
                                freshInstIds.add(u.getInstitutionalId() != null ? u.getInstitutionalId() : "");
                            },
                            () -> {
                                freshNames.add("Faculty Member");
                                freshEmails.add("");
                                freshInstIds.add("");
                            }
                    );
                }
                c.setTeacherNames(freshNames);
                c.setTeacherEmails(freshEmails);
                c.setTeacherInstitutionalIds(freshInstIds);
                c.setTeacherName(String.join(", ", freshNames));
            }
        }
    }

    public List<Course> getTeacherCourses(UserDetailsImpl currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            List<Course> all = courseRepository.findAll();
            enrichWithLatestTeacherNames(all);
            return all;
        }
        List<Course> courses = courseRepository.findByAssignedTeacher(currentUser.getId());
        enrichWithLatestTeacherNames(courses);
        return courses;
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

    public Course addInstructor(String courseId, String instructorId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new AppException("Instructor not found with id: " + instructorId));

        if (instructor.getRole() != Role.ROLE_TEACHER && instructor.getRole() != Role.ROLE_ADMIN) {
            throw new AppException("Only faculty members or administrators can be assigned as course instructors.");
        }

        if (course.getTeacherIds() == null) {
            course.setTeacherIds(new ArrayList<>());
        }
        if (course.getTeacherNames() == null) {
            course.setTeacherNames(new ArrayList<>());
        }
        if (course.getTeacherEmails() == null) {
            course.setTeacherEmails(new ArrayList<>());
        }
        if (course.getTeacherInstitutionalIds() == null) {
            course.setTeacherInstitutionalIds(new ArrayList<>());
        }

        // Ensure current primary teacher is in list
        if (course.getTeacherId() != null && !course.getTeacherIds().contains(course.getTeacherId())) {
            course.getTeacherIds().add(0, course.getTeacherId());
            course.getTeacherNames().add(0, course.getTeacherName());
            course.getTeacherEmails().add(0, course.getTeacherEmail());
            User orig = userRepository.findById(course.getTeacherId()).orElse(null);
            course.getTeacherInstitutionalIds().add(0, orig != null && orig.getInstitutionalId() != null ? orig.getInstitutionalId() : "");
        }

        if (!course.getTeacherIds().contains(instructorId)) {
            course.getTeacherIds().add(instructorId);
            course.getTeacherNames().add(instructor.getName());
            course.getTeacherEmails().add(instructor.getEmail());
            course.getTeacherInstitutionalIds().add(instructor.getInstitutionalId() != null ? instructor.getInstitutionalId() : "");
        }

        course.setTeacherName(String.join(", ", course.getTeacherNames()));
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course removeInstructor(String courseId, String instructorId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        if (course.getTeacherIds() == null || course.getTeacherIds().size() <= 1) {
            throw new AppException("A course must have at least one assigned instructor.");
        }

        int idx = course.getTeacherIds().indexOf(instructorId);
        if (idx != -1) {
            course.getTeacherIds().remove(idx);
            if (course.getTeacherNames() != null && course.getTeacherNames().size() > idx) {
                course.getTeacherNames().remove(idx);
            }
            if (course.getTeacherEmails() != null && course.getTeacherEmails().size() > idx) {
                course.getTeacherEmails().remove(idx);
            }
            if (course.getTeacherInstitutionalIds() != null && course.getTeacherInstitutionalIds().size() > idx) {
                course.getTeacherInstitutionalIds().remove(idx);
            }
        }

        if (instructorId.equals(course.getTeacherId()) && !course.getTeacherIds().isEmpty()) {
            course.setTeacherId(course.getTeacherIds().get(0));
            if (course.getTeacherEmails() != null && !course.getTeacherEmails().isEmpty()) {
                course.setTeacherEmail(course.getTeacherEmails().get(0));
            }
        }

        course.setTeacherName(String.join(", ", course.getTeacherNames()));
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public List<com.unilearn.dto.response.UserResponse> getAvailableFaculty() {
        return userRepository.findByRole(Role.ROLE_TEACHER).stream()
                .filter(User::isActive)
                .map(com.unilearn.dto.response.UserResponse::fromUser)
                .toList();
    }

    private void validateTeacherOrAdminAccess(Course course, UserDetailsImpl currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean isAssigned = (course.getTeacherId() != null && course.getTeacherId().equals(currentUser.getId()))
                || (course.getTeacherIds() != null && course.getTeacherIds().contains(currentUser.getId()));
        if (!isAdmin && !isAssigned) {
            throw new AppException("Access denied: You are not authorized to modify this course.");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "unknown";
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }
}
