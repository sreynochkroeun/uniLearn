package com.unilearn.service;

import com.unilearn.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Objects;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path rootLocation;

    public FileStorageService(@Value("${file.upload-dir:./uploads}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.rootLocation.resolve("materials"));
            Files.createDirectories(this.rootLocation.resolve("submissions"));
            Files.createDirectories(this.rootLocation.resolve("avatars"));
        } catch (IOException e) {
            throw new AppException("Could not initialize upload folders: " + e.getMessage());
        }
    }

    public String saveAvatar(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        String ext = getFileExtension(originalFilename);
        if (!ext.matches("^(jpg|jpeg|png|webp|gif)$")) {
            throw new AppException("Invalid image file format. Supported: .jpg, .jpeg, .png, .webp, .gif");
        }
        return storeFile(file, "avatars");
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "";
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    public String saveMaterial(MultipartFile file) {
        return storeFile(file, "materials");
    }

    public String saveSubmission(MultipartFile file) {
        return storeFile(file, "submissions");
    }

    public String storeFile(MultipartFile file, String subfolder) {
        if (file.isEmpty()) {
            throw new AppException("Failed to store empty file.");
        }

        String originalFilename = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        if (originalFilename.contains("..")) {
            throw new AppException("Cannot store file with relative path outside current directory: " + originalFilename);
        }

        // Generate unique filename: uuid-filename
        String uniqueFilename = UUID.randomUUID() + "-" + originalFilename;

        try {
            Path targetLocation = this.rootLocation.resolve(subfolder).normalize();
            if (!Files.exists(targetLocation)) {
                Files.createDirectories(targetLocation);
            }
            Path destinationFile = targetLocation.resolve(uniqueFilename);
            Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);

            // Return accessible URL relative path
            return "/uploads/" + subfolder + "/" + uniqueFilename;
        } catch (IOException e) {
            throw new AppException("Failed to store file " + uniqueFilename + ": " + e.getMessage());
        }
    }

    public Path resolveFilePath(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith("/uploads/")) {
            return null;
        }
        String relativePath = fileUrl.substring("/uploads/".length());
        Path filePath = this.rootLocation.resolve(relativePath).normalize();
        if (!filePath.startsWith(this.rootLocation)) {
            return null;
        }
        return filePath;
    }

    public void deleteFile(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith("/uploads/")) {
            return;
        }
        try {
            String relativePath = fileUrl.substring("/uploads/".length());
            Path filePath = this.rootLocation.resolve(relativePath).normalize();
            Files.deleteIfExists(filePath);
        } catch (IOException ignored) {
            // Log warning or ignore if file already missing
        }
    }
}
