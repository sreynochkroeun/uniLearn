package com.unilearn.config;

import com.unilearn.model.*;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        // 1. Seed Accounts if empty
        if (userRepository.count() == 0) {
            logger.info("Database empty. Seeding initial academic accounts for testing...");

            User admin = User.builder()
                    .name("Hệ Thống Admin")
                    .email("admin@unilearn.edu")
                    .password(encoder.encode("admin123"))
                    .role(Role.ROLE_ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);

            User teacher = User.builder()
                    .name("TS. Nguyen Van Thanh (Giảng viên)")
                    .email("teacher@unilearn.edu")
                    .password(encoder.encode("password123"))
                    .role(Role.ROLE_TEACHER)
                    .active(true)
                    .build();
            userRepository.save(teacher);

            User student = User.builder()
                    .name("Nguyen Van A (Sinh viên)")
                    .email("student@unilearn.edu")
                    .password(encoder.encode("password123"))
                    .role(Role.ROLE_STUDENT)
                    .active(true)
                    .build();
            userRepository.save(student);

            logger.info("Seeded 3 default accounts: admin@unilearn.edu, teacher@unilearn.edu, student@unilearn.edu");
        }

        // 2. Seed Academic Courses if empty
        if (courseRepository.count() == 0) {
            logger.info("No courses found. Seeding initial university courses with syllabus, slides, and quizzes...");

            User teacher = userRepository.findByEmail("teacher@unilearn.edu").orElse(null);
            String teacherId = teacher != null ? teacher.getId() : "teacher_demo_id";
            String teacherName = teacher != null ? teacher.getName() : "TS. Nguyen Van Thanh";
            String teacherEmail = teacher != null ? teacher.getEmail() : "teacher@unilearn.edu";

            // --- Course 1: Database Systems ---
            List<CourseModule> dbModules = new ArrayList<>();

            // Module 1: Introduction & Relational Model
            List<Question> dbQuestions = new ArrayList<>();
            dbQuestions.add(Question.builder()
                    .id(UUID.randomUUID().toString())
                    .type(QuestionType.QCM)
                    .prompt("Which constraint ensures that every row in a database table is uniquely identifiable and not null?")
                    .options(Arrays.asList("FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"))
                    .correctOptionIndex(1)
                    .explanation("PRIMARY KEY uniquely identifies each record in a table and strictly forbids NULL values.")
                    .points(1)
                    .build());

            dbQuestions.add(Question.builder()
                    .id(UUID.randomUUID().toString())
                    .type(QuestionType.QCM)
                    .prompt("Which Normal Form removes partial functional dependencies on a composite primary key?")
                    .options(Arrays.asList("1NF", "2NF", "3NF", "BCNF"))
                    .correctOptionIndex(1)
                    .explanation("Second Normal Form (2NF) addresses partial key dependencies.")
                    .points(1)
                    .build());

            dbQuestions.add(Question.builder()
                    .id(UUID.randomUUID().toString())
                    .type(QuestionType.FILL_BLANK)
                    .prompt("The standard language used to create, query, and manipulate relational databases is ______.")
                    .correctAnswer("SQL")
                    .explanation("SQL stands for Structured Query Language.")
                    .points(1)
                    .build());

            Quiz dbQuiz1 = Quiz.builder()
                    .id(UUID.randomUUID().toString())
                    .title("Week 1 Checkpoint: Relational Model & SQL Basics")
                    .description("Test your understanding of primary keys, normal forms, and SQL queries.")
                    .durationMinutes(10)
                    .questions(dbQuestions)
                    .build();

            CourseMaterial dbSlide1 = CourseMaterial.builder()
                    .id(UUID.randomUUID().toString())
                    .title("Lecture 1: Introduction to DBMS & Relational Algebra")
                    .fileUrl("/uploads/materials/sample_lecture1.pdf")
                    .originalFileName("Lecture1_DBMS_Intro.pdf")
                    .fileType("pdf")
                    .fileSize(1024 * 512)
                    .uploadedAt(LocalDateTime.now())
                    .build();

            CourseModule dbModule1 = CourseModule.builder()
                    .id(UUID.randomUUID().toString())
                    .weekNumber(1)
                    .title("Week 1: Introduction to Relational Databases")
                    .description("Foundations of DBMS, entity relationships, and relational integrity rules.")
                    .materials(new ArrayList<>(List.of(dbSlide1)))
                    .quizzes(new ArrayList<>(List.of(dbQuiz1)))
                    .build();

            CourseModule dbModule2 = CourseModule.builder()
                    .id(UUID.randomUUID().toString())
                    .weekNumber(2)
                    .title("Week 2: SQL Advanced Queries & Indexing")
                    .description("Deep dive into JOINs, subqueries, indexing mechanisms (B-Tree), and execution plans.")
                    .materials(new ArrayList<>())
                    .quizzes(new ArrayList<>())
                    .build();

            dbModules.add(dbModule1);
            dbModules.add(dbModule2);

            Course dbCourse = Course.builder()
                    .code("IT3080")
                    .title("Database Systems (Hệ Cơ sở dữ liệu)")
                    .description("Comprehensive university course covering relational data models, SQL querying, schema normalization, indexing, transaction management, and ACID properties.")
                    .credits(3)
                    .semester("20261")
                    .teacherId(teacherId)
                    .teacherName(teacherName)
                    .teacherEmail(teacherEmail)
                    .status(CourseStatus.PUBLISHED)
                    .modules(dbModules)
                    .enrolledCount(0)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            courseRepository.save(dbCourse);

            // --- Course 2: Software Engineering ---
            List<CourseModule> seModules = new ArrayList<>();
            List<Question> seQuestions = new ArrayList<>();

            seQuestions.add(Question.builder()
                    .id(UUID.randomUUID().toString())
                    .type(QuestionType.QCM)
                    .prompt("In Agile Scrum, who is primarily responsible for maximizing the value of the product resulting from work of the team?")
                    .options(Arrays.asList("Scrum Master", "Product Owner", "Software Architect", "Lead Developer"))
                    .correctOptionIndex(1)
                    .explanation("The Product Owner is explicitly accountable for maximizing product value and managing the product backlog.")
                    .points(1)
                    .build());

            seQuestions.add(Question.builder()
                    .id(UUID.randomUUID().toString())
                    .type(QuestionType.FILL_BLANK)
                    .prompt("A fixed timeboxed iteration in Scrum during which a usable increment is created is called a ______.")
                    .correctAnswer("Sprint")
                    .explanation("A Sprint is a repeatable work cycle that typically lasts 1 to 4 weeks.")
                    .points(1)
                    .build());

            Quiz seQuiz1 = Quiz.builder()
                    .id(UUID.randomUUID().toString())
                    .title("Week 1 Checkpoint: Agile & Scrum Frameworks")
                    .description("Quick knowledge check on Scrum roles, events, and artifacts.")
                    .durationMinutes(10)
                    .questions(seQuestions)
                    .build();

            CourseMaterial seSlide1 = CourseMaterial.builder()
                    .id(UUID.randomUUID().toString())
                    .title("Lecture 1: Software Lifecycle & Agile Principles")
                    .fileUrl("/uploads/materials/sample_lecture1_se.pdf")
                    .originalFileName("Lecture1_SE_Agile.pdf")
                    .fileType("pdf")
                    .fileSize(1024 * 768)
                    .uploadedAt(LocalDateTime.now())
                    .build();

            CourseModule seModule1 = CourseModule.builder()
                    .id(UUID.randomUUID().toString())
                    .weekNumber(1)
                    .title("Week 1: Software Development Life Cycle (SDLC) & Agile")
                    .description("Evolution from Waterfall to Agile Scrum, roles, user stories, and continuous delivery.")
                    .materials(new ArrayList<>(List.of(seSlide1)))
                    .quizzes(new ArrayList<>(List.of(seQuiz1)))
                    .build();

            seModules.add(seModule1);

            Course seCourse = Course.builder()
                    .code("IT3180")
                    .title("Software Engineering (Kỹ thuật phần mềm)")
                    .description("Principles and methods for professional software development, requirements engineering, design patterns, Agile/Scrum processes, and automated testing.")
                    .credits(3)
                    .semester("20261")
                    .teacherId(teacherId)
                    .teacherName(teacherName)
                    .teacherEmail(teacherEmail)
                    .status(CourseStatus.PUBLISHED)
                    .modules(seModules)
                    .enrolledCount(0)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            courseRepository.save(seCourse);

            logger.info("Successfully seeded 2 courses: IT3080 & IT3180 with modules, materials, and quizzes!");
        }

        // 3. Sync all courses with latest teacher names from Users collection
        List<Course> allCourses = courseRepository.findAll();
        for (Course c : allCourses) {
            boolean changed = false;
            if (c.getTeacherId() != null) {
                User t = userRepository.findById(c.getTeacherId()).orElse(null);
                if (t != null && !t.getName().equals(c.getTeacherName())) {
                    c.setTeacherName(t.getName());
                    c.setTeacherEmail(t.getEmail());
                    changed = true;
                }
            }
            if ("TS. Nguyen Van B".equals(c.getTeacherName()) || "TS. Nguyen Van B (Giảng viên)".equals(c.getTeacherName())) {
                c.setTeacherName("TS. Nguyen Van Thanh");
                changed = true;
            }
            if (changed) {
                courseRepository.save(c);
                logger.info("Synchronized course {} with updated instructor name: {}", c.getCode(), c.getTeacherName());
            }
        }

        // 4. Ensure all existing users have institutional IDs
        int studentSeq = 1;
        int teacherSeq = 1;
        int adminSeq = 1;
        List<User> allUsers = userRepository.findAll();
        for (User u : allUsers) {
            boolean userChanged = false;
            if (u.getInstitutionalId() == null || u.getInstitutionalId().isBlank()) {
                if (u.getRole() == Role.ROLE_STUDENT) {
                    u.setInstitutionalId(String.format("2026%04d", studentSeq++));
                } else if (u.getRole() == Role.ROLE_TEACHER) {
                    u.setInstitutionalId(String.format("GV%04d", 1000 + teacherSeq++));
                } else {
                    u.setInstitutionalId(String.format("ADM%03d", adminSeq++));
                }
                userChanged = true;
            }
            if (userChanged) {
                userRepository.save(u);
                logger.info("Assigned institutional ID {} to user {}", u.getInstitutionalId(), u.getEmail());
            }
        }

        // 5. Ensure all existing courses have teacherIds list initialized
        for (Course c : allCourses) {
            boolean courseChanged = false;
            if (c.getTeacherIds() == null || c.getTeacherIds().isEmpty()) {
                if (c.getTeacherId() != null) {
                    c.setTeacherIds(new ArrayList<>(List.of(c.getTeacherId())));
                    c.setTeacherNames(new ArrayList<>(List.of(c.getTeacherName() != null ? c.getTeacherName() : "Faculty Member")));
                    c.setTeacherEmails(new ArrayList<>(List.of(c.getTeacherEmail() != null ? c.getTeacherEmail() : "")));
                    User t = userRepository.findById(c.getTeacherId()).orElse(null);
                    c.setTeacherInstitutionalIds(new ArrayList<>(List.of(t != null && t.getInstitutionalId() != null ? t.getInstitutionalId() : "")));
                    courseChanged = true;
                }
            } else if (c.getTeacherInstitutionalIds() == null || c.getTeacherInstitutionalIds().isEmpty()) {
                List<String> instIds = new ArrayList<>();
                for (String tId : c.getTeacherIds()) {
                    User t = userRepository.findById(tId).orElse(null);
                    instIds.add(t != null && t.getInstitutionalId() != null ? t.getInstitutionalId() : "");
                }
                c.setTeacherInstitutionalIds(instIds);
                courseChanged = true;
            }
            if (courseChanged) {
                courseRepository.save(c);
            }
        }
    }
}
