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
        return enrollmentRepository.findByStudentId(studentId);
    }

    public Enrollment getEnrollment(String courseId, String studentId) {
        return enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new AppException("You are not enrolled in this course."));
    }

    public Enrollment markMaterialRead(String courseId, String materialId, UserDetailsImpl studentUser) {
        Enrollment enrollment = getEnrollment(courseId, studentUser.getId());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found: " + courseId));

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
        for (CourseModule module : course.getModules()) {
            for (Quiz q : module.getQuizzes()) {
                if (q.getId().equals(quizId)) {
                    targetQuiz = q;
                    break;
                }
            }
            if (targetQuiz != null) break;
        }

        if (targetQuiz == null) {
            throw new AppException("Quiz not found with id: " + quizId);
        }

        int score = 0;
        int totalPoints = 0;
        List<QuizGradingResponse.QuestionFeedback> feedbackList = new ArrayList<>();
        Map<String, String> submittedAnswers = request.getAnswers() != null ? request.getAnswers() : new HashMap<>();

        for (Question q : targetQuiz.getQuestions()) {
            int qPoints = q.getPoints() > 0 ? q.getPoints() : 1;
            totalPoints += qPoints;

            String studentAns = submittedAnswers.get(q.getId());
            boolean isCorrect = false;
            String expectedDisplay = "";

            if (q.getType() == QuestionType.QCM) {
                // QCM evaluation
                if (q.getCorrectOptionIndex() != null && q.getOptions() != null && q.getCorrectOptionIndex() < q.getOptions().size()) {
                    expectedDisplay = q.getOptions().get(q.getCorrectOptionIndex());
                    if (studentAns != null) {
                        String cleanAns = studentAns.trim();
                        // check if matches option index (e.g. "0", "1") or option string
                        if (cleanAns.equals(String.valueOf(q.getCorrectOptionIndex())) || cleanAns.equalsIgnoreCase(expectedDisplay)) {
                            isCorrect = true;
                        }
                    }
                }
            } else if (q.getType() == QuestionType.FILL_BLANK) {
                // Fill-in-the-blank evaluation
                expectedDisplay = q.getCorrectAnswer() != null ? q.getCorrectAnswer().trim() : "";
                if (studentAns != null && !studentAns.isBlank() && !expectedDisplay.isBlank()) {
                    if (studentAns.trim().equalsIgnoreCase(expectedDisplay)) {
                        isCorrect = true;
                    }
                }
            }

            int pointsAwarded = isCorrect ? qPoints : 0;
            score += pointsAwarded;

            feedbackList.add(QuizGradingResponse.QuestionFeedback.builder()
                    .questionId(q.getId())
                    .prompt(q.getPrompt())
                    .studentAnswer(studentAns != null ? studentAns : "No answer provided")
                    .correctAnswer(expectedDisplay)
                    .isCorrect(isCorrect)
                    .pointsAwarded(pointsAwarded)
                    .explanation(q.getExplanation() != null ? q.getExplanation() : "")
                    .build());
        }

        double percentage = totalPoints > 0 ? Math.round(((double) score / totalPoints) * 1000.0) / 10.0 : 0.0;
        boolean passed = percentage >= 50.0;

        // Record quiz result
        QuizResult result = QuizResult.builder()
                .quizId(quizId)
                .quizTitle(targetQuiz.getTitle())
                .score(score)
                .totalPoints(totalPoints)
                .percentage(percentage)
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
                .score(score)
                .totalPoints(totalPoints)
                .percentage(percentage)
                .passed(passed)
                .newCourseProgressPercent(enrollment.getProgressPercent())
                .feedback(feedbackList)
                .build();
    }

    private double calculateProgress(Course course, Set<String> completedItemIds) {
        int totalItems = 0;
        if (course.getModules() != null) {
            for (CourseModule mod : course.getModules()) {
                if (mod.getMaterials() != null) totalItems += mod.getMaterials().size();
                if (mod.getQuizzes() != null) totalItems += mod.getQuizzes().size();
            }
        }
        if (totalItems == 0) return 100.0;
        double percent = ((double) completedItemIds.size() / totalItems) * 100.0;
        return Math.min(100.0, Math.round(percent * 10.0) / 10.0);
    }
}
