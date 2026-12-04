package com.unilearn.service;

import com.unilearn.dto.request.CourseRequest;
import com.unilearn.dto.request.ExamRequest;
import com.unilearn.dto.request.ModuleRequest;
import com.unilearn.dto.request.QuizRequest;
import com.unilearn.dto.response.EnrolledStudentResponse;
import com.unilearn.exception.AppException;
import com.unilearn.model.*;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.EnrollmentRepository;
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
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private EnrollmentService enrollmentService;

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
                .totalWeeks(request.getTotalWeeks() != null && request.getTotalWeeks() > 0 ? request.getTotalWeeks() : 0)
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
        if (request.getTotalWeeks() != null && request.getTotalWeeks() > 0) {
            course.setTotalWeeks(request.getTotalWeeks());
        }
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

        List<Question> preparedQuestions = normalizeQuestions(request.getQuestions());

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

    public Course updateQuiz(String courseId, String moduleId, String quizId, QuizRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        Quiz targetQuiz = targetModule.getQuizzes().stream()
                .filter(q -> q.getId().equals(quizId))
                .findFirst()
                .orElseThrow(() -> new AppException("Quiz not found: " + quizId));

        List<Question> preparedQuestions = normalizeQuestions(request.getQuestions());

        targetQuiz.setTitle(request.getTitle().trim());
        targetQuiz.setDescription(request.getDescription());
        targetQuiz.setDurationMinutes(request.getDurationMinutes() > 0 ? request.getDurationMinutes() : 15);
        targetQuiz.setQuestions(preparedQuestions);

        course.setUpdatedAt(LocalDateTime.now());
        Course savedCourse = courseRepository.save(course);
        enrollmentService.regradeQuizForCourse(savedCourse, targetQuiz);
        return savedCourse;
    }

    private List<Question> normalizeQuestions(List<Question> questions) {
        List<Question> prepared = new ArrayList<>();
        if (questions == null) return prepared;

        for (Question q : questions) {
            if (q.getId() == null || q.getId().isBlank()) {
                q.setId(UUID.randomUUID().toString());
            }
            if (q.getType() == QuestionType.QCM) {
                int optionCount = q.getOptions() != null ? q.getOptions().size() : 0;
                List<Integer> indices = new ArrayList<>();
                if (q.getCorrectOptionIndices() != null) {
                    for (Integer idx : q.getCorrectOptionIndices()) {
                        if (idx != null && idx >= 0 && idx < optionCount && !indices.contains(idx)) {
                            indices.add(idx);
                        }
                    }
                }
                if (indices.isEmpty() && q.getCorrectOptionIndex() != null
                        && q.getCorrectOptionIndex() >= 0 && q.getCorrectOptionIndex() < optionCount) {
                    indices.add(q.getCorrectOptionIndex());
                }
                java.util.Collections.sort(indices);
                q.setCorrectOptionIndices(indices);
                if (!indices.isEmpty()) {
                    q.setCorrectOptionIndex(indices.get(0));
                }
            }
            prepared.add(q);
        }
        return prepared;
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

    public Course toggleModuleLock(String courseId, String moduleId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseModule targetModule = course.getModules().stream()
                .filter(m -> m.getId().equals(moduleId))
                .findFirst()
                .orElseThrow(() -> new AppException("Module not found: " + moduleId));

        targetModule.setUnlocked(!targetModule.isUnlocked());
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course addExam(String courseId, ExamRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        List<Question> preparedQuestions = normalizeQuestions(request.getQuestions());

        String examType = request.getType() != null && !request.getType().isBlank()
                ? request.getType().trim().toUpperCase()
                : "MIDTERM";
        double defaultThreshold = "MIDTERM".equals(examType) ? 60.0 : 80.0;
        double requiredProgress = request.getRequiredProgressPercent() != null
                ? request.getRequiredProgressPercent()
                : defaultThreshold;

        CourseExam exam = CourseExam.builder()
                .id(UUID.randomUUID().toString())
                .type(examType)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .durationMinutes(request.getDurationMinutes() > 0 ? request.getDurationMinutes() : 45)
                .requiredProgressPercent(requiredProgress)
                .questions(preparedQuestions)
                .createdAt(LocalDateTime.now())
                .build();

        if (course.getExams() == null) {
            course.setExams(new ArrayList<>());
        }
        course.getExams().add(exam);
        course.setUpdatedAt(LocalDateTime.now());
        return courseRepository.save(course);
    }

    public Course updateExam(String courseId, String examId, ExamRequest request, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        CourseExam targetExam = course.getExams() == null ? null : course.getExams().stream()
                .filter(e -> e.getId().equals(examId))
                .findFirst()
                .orElseThrow(() -> new AppException("Exam not found: " + examId));

        List<Question> preparedQuestions = normalizeQuestions(request.getQuestions());

        if (request.getType() != null && !request.getType().isBlank()) {
            targetExam.setType(request.getType().trim().toUpperCase());
        }
        targetExam.setTitle(request.getTitle().trim());
        targetExam.setDescription(request.getDescription());
        targetExam.setDurationMinutes(request.getDurationMinutes() > 0 ? request.getDurationMinutes() : 45);
        if (request.getRequiredProgressPercent() != null) {
            targetExam.setRequiredProgressPercent(request.getRequiredProgressPercent());
        }
        targetExam.setQuestions(preparedQuestions);

        course.setUpdatedAt(LocalDateTime.now());
        Course savedCourse = courseRepository.save(course);
        enrollmentService.regradeExamForCourse(savedCourse, targetExam);
        return savedCourse;
    }

    public Course deleteExam(String courseId, String examId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        if (course.getExams() != null) {
            course.getExams().removeIf(e -> e.getId().equals(examId));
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

    public List<EnrolledStudentResponse> getEnrolledStudents(String courseId, UserDetailsImpl currentUser) {
        Course course = getCourseById(courseId);
        validateTeacherOrAdminAccess(course, currentUser);

        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        List<String> studentIds = enrollments.stream()
                .map(Enrollment::getStudentId)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();

        java.util.Map<String, User> userMap = new java.util.HashMap<>();
        userRepository.findAllById(studentIds).forEach(u -> userMap.put(u.getId(), u));

        return enrollments.stream()
                .map(e -> {
                    User student = userMap.get(e.getStudentId());
                    return EnrolledStudentResponse.builder()
                            .studentId(e.getStudentId())
                            .institutionalId(student != null ? student.getInstitutionalId() : null)
                            .name(student != null ? student.getName() : e.getStudentName())
                            .email(student != null ? student.getEmail() : e.getStudentEmail())
                            .avatarUrl(student != null ? student.getAvatarUrl() : null)
                            .progressPercent(e.getProgressPercent())
                            .completedItemsCount(e.getCompletedItemIds() != null ? e.getCompletedItemIds().size() : 0)
                            .quizzesCompleted(e.getQuizResults() != null ? e.getQuizResults().size() : 0)
                            .quizResults(e.getQuizResults() != null ? e.getQuizResults() : List.of())
                            .examResults(e.getExamResults() != null ? e.getExamResults() : List.of())
                            .enrolledAt(e.getEnrolledAt())
                            .build();
                })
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
