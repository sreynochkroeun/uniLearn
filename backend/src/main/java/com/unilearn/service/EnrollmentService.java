package com.unilearn.service;

import com.unilearn.dto.request.QuizSubmitRequest;
import com.unilearn.dto.response.QuizGradingResponse;
import com.unilearn.exception.AppException;
import com.unilearn.model.*;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.EnrollmentRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class EnrollmentService {

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    public Enrollment enrollStudent(String courseId, UserDetailsImpl studentUser) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found with id: " + courseId));

        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new AppException("This course is currently in draft mode and not accepting enrollments.");
        }

        Optional<Enrollment> existing = enrollmentRepository.findByStudentIdAndCourseId(studentUser.getId(), courseId);
        if (existing.isPresent()) {
            return existing.get(); // Already enrolled
        }

        Enrollment enrollment = Enrollment.builder()
                .studentId(studentUser.getId())
                .studentName(studentUser.getName())
                .studentEmail(studentUser.getEmail())
                .courseId(course.getId())
                .courseCode(course.getCode())
                .courseTitle(course.getTitle())
                .progressPercent(0.0)
                .completedItemIds(new HashSet<>())
                .quizResults(new ArrayList<>())
                .enrolledAt(LocalDateTime.now())
                .build();

        Enrollment saved = enrollmentRepository.save(enrollment);

        // Update enrolled count in course
        course.setEnrolledCount(course.getEnrolledCount() + 1);
        courseRepository.save(course);

        return saved;
    }

    public List<Enrollment> getStudentEnrollments(String studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        if (enrollments.isEmpty()) return enrollments;

        List<String> courseIds = enrollments.stream()
                .map(Enrollment::getCourseId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        Map<String, Course> courseMap = new HashMap<>();
        courseRepository.findAllById(courseIds).forEach(c -> courseMap.put(c.getId(), c));

        List<Enrollment> dirty = new ArrayList<>();
        for (Enrollment enrollment : enrollments) {
            Course course = courseMap.get(enrollment.getCourseId());
            if (course != null && syncProgress(enrollment, course)) {
                dirty.add(enrollment);
            }
        }
        if (!dirty.isEmpty()) {
            enrollmentRepository.saveAll(dirty);
        }
        return enrollments;
    }

    public Enrollment getEnrollment(String courseId, String studentId) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new AppException("You are not enrolled in this course."));
        courseRepository.findById(courseId).ifPresent(course -> {
            if (syncProgress(enrollment, course)) {
                enrollmentRepository.save(enrollment);
            }
        });
        return enrollment;
    }

    public Enrollment markMaterialRead(String courseId, String materialId, UserDetailsImpl studentUser) {
        Enrollment enrollment = getEnrollment(courseId, studentUser.getId());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found: " + courseId));

        if (course.getModules() != null) {
            for (CourseModule mod : course.getModules()) {
                boolean hasMaterial = mod.getMaterials() != null && mod.getMaterials().stream()
                        .anyMatch(m -> m.getId().equals(materialId));
                if (hasMaterial) {
                    validateModuleAccessible(course, mod, enrollment);
                }
            }
        }

        enrollment.getCompletedItemIds().add(materialId);
        enrollment.setProgressPercent(calculateProgress(course, enrollment.getCompletedItemIds()));
        return enrollmentRepository.save(enrollment);
    }

    public QuizGradingResponse submitAndGradeQuiz(String courseId, String quizId, QuizSubmitRequest request, UserDetailsImpl studentUser) {
        Enrollment enrollment = getEnrollment(courseId, studentUser.getId());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found: " + courseId));

        // Locate quiz in course modules
        Quiz targetQuiz = null;
        CourseModule targetModule = null;
        for (CourseModule module : course.getModules()) {
            for (Quiz q : module.getQuizzes()) {
                if (q.getId().equals(quizId)) {
                    targetQuiz = q;
                    targetModule = module;
                    break;
                }
            }
            if (targetQuiz != null) break;
        }

        if (targetQuiz == null) {
            throw new AppException("Quiz not found with id: " + quizId);
        }
        if (targetModule != null) {
            validateModuleAccessible(course, targetModule, enrollment);
        }

        Map<String, String> submittedAnswers = request.getAnswers() != null ? request.getAnswers() : new HashMap<>();
        GradingOutcome outcome = gradeQuestions(targetQuiz.getQuestions(), submittedAnswers);
        boolean passed = outcome.percentage >= 50.0;

        // Record quiz result
        QuizResult result = QuizResult.builder()
                .quizId(quizId)
                .quizTitle(targetQuiz.getTitle())
                .score(outcome.score)
                .totalPoints(outcome.totalPoints)
                .percentage(outcome.percentage)
                .studentAnswers(submittedAnswers)
                .completedAt(LocalDateTime.now())
                .build();

        // Remove old result for this quiz if present, then add new
        enrollment.getQuizResults().removeIf(r -> r.getQuizId().equals(quizId));
        enrollment.getQuizResults().add(result);

        // Mark quiz completed
        enrollment.getCompletedItemIds().add(quizId);
        enrollment.setProgressPercent(calculateProgress(course, enrollment.getCompletedItemIds()));
        enrollmentRepository.save(enrollment);

        return QuizGradingResponse.builder()
                .quizId(quizId)
                .quizTitle(targetQuiz.getTitle())
                .score(outcome.score)
                .totalPoints(outcome.totalPoints)
                .percentage(outcome.percentage)
                .passed(passed)
                .newCourseProgressPercent(enrollment.getProgressPercent())
                .feedback(outcome.feedbackList)
                .build();
    }

    /**
     * Re-grades all existing student submissions for a quiz after an instructor edits it.
     */
    public void regradeQuizForCourse(Course course, Quiz updatedQuiz) {
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(course.getId());
        List<Enrollment> modified = new ArrayList<>();

        for (Enrollment enrollment : enrollments) {
            if (enrollment.getQuizResults() == null) continue;

            boolean updatedAny = false;
            for (QuizResult existingResult : enrollment.getQuizResults()) {
                if (!updatedQuiz.getId().equals(existingResult.getQuizId())) continue;

                Map<String, String> answers = existingResult.getStudentAnswers() != null
                        ? existingResult.getStudentAnswers()
                        : new HashMap<>();
                GradingOutcome outcome = gradeQuestions(updatedQuiz.getQuestions(), answers);

                existingResult.setQuizTitle(updatedQuiz.getTitle());
                existingResult.setScore(outcome.score);
                existingResult.setTotalPoints(outcome.totalPoints);
                existingResult.setPercentage(outcome.percentage);
                updatedAny = true;
            }

            if (updatedAny) {
                modified.add(enrollment);
            }
        }

        if (!modified.isEmpty()) {
            enrollmentRepository.saveAll(modified);
        }
    }

    public QuizGradingResponse submitAndGradeExam(String courseId, String examId, QuizSubmitRequest request, UserDetailsImpl studentUser) {
        Enrollment enrollment = getEnrollment(courseId, studentUser.getId());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found: " + courseId));

        CourseExam targetExam = course.getExams() == null ? null : course.getExams().stream()
                .filter(e -> e.getId().equals(examId))
                .findFirst()
                .orElse(null);

        if (targetExam == null) {
            throw new AppException("Exam not found with id: " + examId);
        }

        if (enrollment.getExamResults() != null && enrollment.getExamResults().stream()
                .anyMatch(r -> r.getQuizId().equals(examId))) {
            throw new AppException("You have already completed this exam. Retaking is not permitted.");
        }

        double required = targetExam.getRequiredProgressPercent() > 0 ? targetExam.getRequiredProgressPercent() : 60.0;
        if (enrollment.getProgressPercent() < required) {
            throw new AppException("You must complete at least " + Math.round(required)
                    + "% of the course before taking this exam (current: "
                    + Math.round(enrollment.getProgressPercent()) + "%).");
        }

        Map<String, String> submittedAnswers = request.getAnswers() != null ? request.getAnswers() : new HashMap<>();
        GradingOutcome outcome = gradeQuestions(targetExam.getQuestions(), submittedAnswers);
        boolean passed = outcome.percentage >= 50.0;

        QuizResult result = QuizResult.builder()
                .quizId(examId)
                .quizTitle(targetExam.getTitle())
                .score(outcome.score)
                .totalPoints(outcome.totalPoints)
                .percentage(outcome.percentage)
                .studentAnswers(submittedAnswers)
                .completedAt(LocalDateTime.now())
                .build();

        if (enrollment.getExamResults() == null) {
            enrollment.setExamResults(new ArrayList<>());
        }
        enrollment.getExamResults().removeIf(r -> r.getQuizId().equals(examId));
        enrollment.getExamResults().add(result);
        enrollmentRepository.save(enrollment);

        return QuizGradingResponse.builder()
                .quizId(examId)
                .quizTitle(targetExam.getTitle())
                .score(outcome.score)
                .totalPoints(outcome.totalPoints)
                .percentage(outcome.percentage)
                .passed(passed)
                .newCourseProgressPercent(enrollment.getProgressPercent())
                .feedback(outcome.feedbackList)
                .build();
    }

    public void regradeExamForCourse(Course course, CourseExam updatedExam) {
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(course.getId());
        List<Enrollment> modified = new ArrayList<>();

        for (Enrollment enrollment : enrollments) {
            if (enrollment.getExamResults() == null) continue;

            boolean updatedAny = false;
            for (QuizResult existingResult : enrollment.getExamResults()) {
                if (!updatedExam.getId().equals(existingResult.getQuizId())) continue;

                Map<String, String> answers = existingResult.getStudentAnswers() != null
                        ? existingResult.getStudentAnswers()
                        : new HashMap<>();
                GradingOutcome outcome = gradeQuestions(updatedExam.getQuestions(), answers);

                existingResult.setQuizTitle(updatedExam.getTitle());
                existingResult.setScore(outcome.score);
                existingResult.setTotalPoints(outcome.totalPoints);
                existingResult.setPercentage(outcome.percentage);
                updatedAny = true;
            }

            if (updatedAny) {
                modified.add(enrollment);
            }
        }

        if (!modified.isEmpty()) {
            enrollmentRepository.saveAll(modified);
        }
    }

    private GradingOutcome gradeQuestions(List<Question> questions, Map<String, String> submittedAnswers) {
        int score = 0;
        int totalPoints = 0;
        List<QuizGradingResponse.QuestionFeedback> feedbackList = new ArrayList<>();

        if (questions != null) {
            for (Question q : questions) {
                int qPoints = q.getPoints() > 0 ? q.getPoints() : 1;
                totalPoints += qPoints;

                String studentAns = submittedAnswers.get(q.getId());
                boolean isCorrect = false;
                String expectedDisplay = "";
                String studentDisplay = studentAns != null && !studentAns.isBlank() ? studentAns : "No answer provided";

                if (q.getType() == QuestionType.QCM && q.getOptions() != null) {
                    List<String> opts = q.getOptions();
                    Set<Integer> expectedIndices = new TreeSet<>();
                    if (q.isAllowMultiple() && q.getCorrectOptionIndices() != null && !q.getCorrectOptionIndices().isEmpty()) {
                        for (Integer idx : q.getCorrectOptionIndices()) {
                            if (idx != null && idx >= 0 && idx < opts.size()) {
                                expectedIndices.add(idx);
                            }
                        }
                    } else if (q.getCorrectOptionIndex() != null && q.getCorrectOptionIndex() >= 0 && q.getCorrectOptionIndex() < opts.size()) {
                        expectedIndices.add(q.getCorrectOptionIndex());
                    } else if (q.getCorrectOptionIndices() != null) {
                        for (Integer idx : q.getCorrectOptionIndices()) {
                            if (idx != null && idx >= 0 && idx < opts.size()) {
                                expectedIndices.add(idx);
                            }
                        }
                    }

                    expectedDisplay = expectedIndices.stream()
                            .map(opts::get)
                            .collect(java.util.stream.Collectors.joining(", "));

                    if (!expectedIndices.isEmpty() && studentAns != null && !studentAns.isBlank()) {
                        Set<Integer> studentIndices = new TreeSet<>();
                        for (String token : studentAns.split(",")) {
                            String clean = token.trim();
                            if (clean.isEmpty()) continue;
                            try {
                                int idx = Integer.parseInt(clean);
                                if (idx >= 0 && idx < opts.size()) {
                                    studentIndices.add(idx);
                                }
                            } catch (NumberFormatException ignored) {
                                for (int i = 0; i < opts.size(); i++) {
                                    if (opts.get(i).trim().equalsIgnoreCase(clean)) {
                                        studentIndices.add(i);
                                        break;
                                    }
                                }
                            }
                        }
                        if (!studentIndices.isEmpty()) {
                            studentDisplay = studentIndices.stream()
                                    .map(opts::get)
                                    .collect(java.util.stream.Collectors.joining(", "));
                        }
                        isCorrect = studentIndices.equals(expectedIndices);
                    }
                } else if (q.getType() == QuestionType.FILL_BLANK) {
                    expectedDisplay = q.getCorrectAnswer() != null
                            ? q.getCorrectAnswer().trim().replaceAll("\\s+", " ")
                            : "";
                    if (studentAns != null && !studentAns.isBlank() && !expectedDisplay.isBlank()) {
                        String normalizedStudent = studentAns.trim().replaceAll("\\s+", " ");
                        if (normalizedStudent.equalsIgnoreCase(expectedDisplay)) {
                            isCorrect = true;
                        }
                    }
                }

                int pointsAwarded = isCorrect ? qPoints : 0;
                score += pointsAwarded;

                feedbackList.add(QuizGradingResponse.QuestionFeedback.builder()
                        .questionId(q.getId())
                        .prompt(q.getPrompt())
                        .studentAnswer(studentDisplay)
                        .correctAnswer(expectedDisplay)
                        .isCorrect(isCorrect)
                        .pointsAwarded(pointsAwarded)
                        .explanation(q.getExplanation() != null ? q.getExplanation() : "")
                        .build());
            }
        }

        double percentage = totalPoints > 0 ? Math.round(((double) score / totalPoints) * 1000.0) / 10.0 : 0.0;
        return new GradingOutcome(score, totalPoints, percentage, feedbackList);
    }

    private record GradingOutcome(
            int score,
            int totalPoints,
            double percentage,
            List<QuizGradingResponse.QuestionFeedback> feedbackList
    ) {}

    private boolean syncProgress(Enrollment enrollment, Course course) {
        Set<String> completed = enrollment.getCompletedItemIds() != null
                ? enrollment.getCompletedItemIds()
                : new HashSet<>();
        double recalculated = calculateProgress(course, completed);
        if (Double.compare(recalculated, enrollment.getProgressPercent()) != 0) {
            enrollment.setProgressPercent(recalculated);
            return true;
        }
        return false;
    }

    private double calculateProgress(Course course, Set<String> completedItemIds) {
        List<CourseModule> modules = course.getModules() != null ? course.getModules() : List.of();
        int maxWeek = modules.stream()
                .mapToInt(CourseModule::getWeekNumber)
                .max()
                .orElse(0);
        int configuredWeeks = course.getTotalWeeks() > 0 ? course.getTotalWeeks() : 0;
        int totalWeeks = Math.max(configuredWeeks, maxWeek);
        if (totalWeeks == 0) return 0.0;

        double completedWeekScore = 0.0;
        Set<String> completed = completedItemIds != null ? completedItemIds : Set.of();

        for (CourseModule mod : modules) {
            int weekItems = 0;
            int weekCompleted = 0;

            if (mod.getMaterials() != null) {
                for (CourseMaterial m : mod.getMaterials()) {
                    weekItems++;
                    if (m.getId() != null && completed.contains(m.getId())) {
                        weekCompleted++;
                    }
                }
            }
            if (mod.getQuizzes() != null) {
                for (Quiz q : mod.getQuizzes()) {
                    weekItems++;
                    if (q.getId() != null && completed.contains(q.getId())) {
                        weekCompleted++;
                    }
                }
            }

            if (weekItems > 0) {
                completedWeekScore += (double) weekCompleted / weekItems;
            }
        }

        double percent = (completedWeekScore / totalWeeks) * 100.0;
        return Math.min(100.0, Math.round(percent * 10.0) / 10.0);
    }

    private void validateModuleAccessible(Course course, CourseModule mod, Enrollment enrollment) {
        if (!mod.isUnlocked()) {
            throw new AppException("This week is currently locked by the instructor.");
        }
        CourseExam midtermExam = course.getExams() == null ? null : course.getExams().stream()
                .filter(e -> "MIDTERM".equalsIgnoreCase(e.getType()))
                .findFirst()
                .orElse(null);
        if (midtermExam == null) return;

        int maxWeek = course.getModules() == null ? 0 : course.getModules().stream()
                .mapToInt(CourseModule::getWeekNumber)
                .max()
                .orElse(0);
        int totalWeeks = Math.max(course.getTotalWeeks() > 0 ? course.getTotalWeeks() : 0, maxWeek);
        int midtermCutoffWeek = (int) Math.ceil(totalWeeks * 0.6);

        if (mod.getWeekNumber() > midtermCutoffWeek) {
            boolean finishedMidterm = enrollment.getExamResults() != null && enrollment.getExamResults().stream()
                    .anyMatch(r -> midtermExam.getId().equals(r.getQuizId()));
            if (!finishedMidterm) {
                throw new AppException("Please finish the Midterm Exam first to unlock Week "
                        + mod.getWeekNumber() + " and the second half of the course.");
            }
        }
    }
}
