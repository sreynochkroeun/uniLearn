package com.unilearn.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unilearn.dto.request.AiTutorRequest;
import com.unilearn.exception.AppException;
import com.unilearn.model.Course;
import com.unilearn.model.CourseMaterial;
import com.unilearn.model.CourseModule;
import com.unilearn.repository.CourseRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@Service
public class AiService {

    private static final String GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-3.6-flash}")
    private String geminiModel;

    private final RestClient restClient;

    public AiService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(25_000);
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public Map<String, Object> askCourseTutor(String courseId, AiTutorRequest request, UserDetailsImpl user) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found: " + courseId));

        boolean isStudent = user.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_STUDENT"));

        StringBuilder contextBuilder = new StringBuilder();
        contextBuilder.append("Course: ").append(course.getCode()).append(" - ").append(course.getTitle()).append("\n");
        if (course.getDescription() != null && !course.getDescription().isBlank()) {
            contextBuilder.append("Description: ").append(course.getDescription()).append("\n");
        }
        contextBuilder.append("\nCourse Syllabus & Lecture Slides:\n");

        List<CourseModule> modules = course.getModules() != null ? new ArrayList<>(course.getModules()) : new ArrayList<>();
        // Prioritize selected week if specified
        if (request.getWeekId() != null && !request.getWeekId().isBlank() && !"ALL".equalsIgnoreCase(request.getWeekId())) {
            modules.sort((a, b) -> {
                boolean aMatch = request.getWeekId().equals(a.getId());
                boolean bMatch = request.getWeekId().equals(b.getId());
                if (aMatch != bMatch) return aMatch ? -1 : 1;
                return Integer.compare(a.getWeekNumber(), b.getWeekNumber());
            });
        }

        int remainingChars = 18000;
        for (CourseModule mod : modules) {
            if (isStudent && !mod.isUnlocked()) {
                continue;
            }
            contextBuilder.append("\n--- Week ").append(mod.getWeekNumber()).append(": ").append(mod.getTitle()).append(" ---\n");
            if (mod.getDescription() != null && !mod.getDescription().isBlank()) {
                contextBuilder.append("Topic: ").append(mod.getDescription()).append("\n");
            }
            if (mod.getMaterials() != null) {
                for (CourseMaterial mat : mod.getMaterials()) {
                    if (remainingChars <= 500) break;
                    String text = extractPdfText(mat.getFileUrl(), Math.min(4500, remainingChars));
                    if (!text.isBlank()) {
                        contextBuilder.append("[Slide: ").append(mat.getTitle()).append("]\n").append(text).append("\n");
                        remainingChars -= text.length();
                    }
                }
            }
        }

        String systemInstruction = """
                You are the UniLearn AI Course Tutor for %s (%s).
                Help the student understand concepts clearly, step by step, grounded in the course materials below.
                Rules:
                - Base your explanations primarily on the provided course syllabus and lecture slides.
                - Cite the relevant Week or Slide title when helpful.
                - If the student asks something outside the provided slides, clearly state that it is not covered in the uploaded slides before giving a brief general explanation.
                - Keep answers concise, encouraging, and formatted in clean Markdown.
                - Never invent course deadlines, grades, or exam questions.
                
                COURSE CONTEXT:
                %s
                """.formatted(course.getCode(), course.getTitle(), contextBuilder.toString());

        String answer = callGemini(request.getQuestion(), request.getHistory(), systemInstruction);
        return Map.of("answer", answer);
    }

    private String extractPdfText(String fileUrl, int maxChars) {
        Path path = fileStorageService.resolveFilePath(fileUrl);
        if (path == null || !Files.exists(path) || !path.toString().toLowerCase().endsWith(".pdf")) {
            return "";
        }
        try (PDDocument document = Loader.loadPDF(path.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            if (text == null) return "";
            text = text.replaceAll("\\s+", " ").trim();
            if (text.length() > maxChars) {
                return text.substring(0, maxChars) + "...";
            }
            return text;
        } catch (Exception e) {
            return "";
        }
    }

    @SuppressWarnings("unchecked")
    private String callGemini(String userPrompt, List<AiTutorRequest.ChatTurn> history, String systemInstruction) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new AppException("AI service is not configured. Please set GEMINI_API_KEY in backend/src/main/resources/application.properties or as an environment variable.");
        }

        List<Map<String, Object>> contents = new ArrayList<>();
        if (history != null) {
            int start = Math.max(0, history.size() - 6);
            for (int i = start; i < history.size(); i++) {
                AiTutorRequest.ChatTurn turn = history.get(i);
                if (turn.getText() == null || turn.getText().isBlank()) continue;
                String geminiRole = "assistant".equalsIgnoreCase(turn.getRole()) ? "model" : "user";
                contents.add(Map.of(
                        "role", geminiRole,
                        "parts", List.of(Map.of("text", turn.getText()))
                ));
            }
        }
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userPrompt))
        ));

        Map<String, Object> body = new LinkedHashMap<>();
        if (systemInstruction != null && !systemInstruction.isBlank()) {
            body.put("system_instruction", Map.of(
                    "parts", List.of(Map.of("text", systemInstruction))
            ));
        }
        body.put("contents", contents);

        List<String> candidateModels = new ArrayList<>();
        if (geminiModel != null && !geminiModel.isBlank()) {
            candidateModels.add(geminiModel.trim());
        }
        for (String fallback : List.of("gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-flash-latest")) {
            if (!candidateModels.contains(fallback)) {
                candidateModels.add(fallback);
            }
        }

        String lastError = "Failed to reach AI service.";
        for (String model : candidateModels) {
            String url = GEMINI_BASE_URL + model + ":generateContent?key=" + geminiApiKey.trim();
            try {
                String rawResponse = restClient.post()
                        .uri(url)
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(String.class);

                if (rawResponse == null || rawResponse.isBlank()) {
                    throw new AppException("AI returned an empty response.");
                }
                Map<String, Object> response = objectMapper.readValue(rawResponse, Map.class);
                if (!response.containsKey("candidates")) {
                    throw new AppException("AI returned an unexpected response.");
                }
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (candidates == null || candidates.isEmpty()) {
                    throw new AppException("AI did not return any candidates.");
                }
                Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                if (parts == null || parts.isEmpty()) {
                    throw new AppException("AI response had no text content.");
                }
                return String.valueOf(parts.get(0).get("text"));
            } catch (RestClientResponseException ex) {
                int code = ex.getStatusCode().value();
                lastError = "Gemini API error (" + code + "): " + ex.getResponseBodyAsString();
                // Try next model on temporary overload (503), rate limit (429), or deprecated/missing model (404)
                if (code == 503 || code == 429 || code == 404) {
                    continue;
                }
                throw new AppException(lastError);
            } catch (AppException ex) {
                throw ex;
            } catch (Exception ex) {
                lastError = "Failed to reach AI service: " + ex.getMessage();
            }
        }
        throw new AppException(lastError);
    }
}
