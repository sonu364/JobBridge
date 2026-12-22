package com.jobbridge.util;

import com.jobbridge.exception.FileStorageException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Handles secure local PDF resume storage with path-traversal protection,
 * content-type verification, file-size limits, and PDF magic-byte checks.
 */
@Slf4j
@Component
public class FileStorageUtil {

    private static final String PDF_CONTENT_TYPE = "application/pdf";
    private static final byte[] PDF_SIGNATURE = new byte[]{0x25, 0x50, 0x44, 0x46}; // %PDF

    private final Path uploadDir;
    private final long maxFileSizeBytes;

    public FileStorageUtil(
            @Value("${app.storage.resume-dir}") String resumeDir,
            @Value("${app.storage.max-resume-size-bytes:5242880}") long maxFileSizeBytes) {
        this.uploadDir = Paths.get(resumeDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = maxFileSizeBytes;
        try {
            Files.createDirectories(this.uploadDir);
        } catch (IOException ex) {
            throw new FileStorageException("Could not initialize resume upload directory.", ex);
        }
    }

    public StoredFile storePdfResume(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException("Please select a PDF resume file to upload.");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new FileStorageException("Resume file size exceeds the 5 MB limit.");
        }

        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf"
        );
        if (originalName.contains("..")) {
            throw new FileStorageException("Invalid file name.");
        }
        if (!originalName.toLowerCase().endsWith(".pdf")) {
            throw new FileStorageException("Only PDF resume files (.pdf) are allowed.");
        }

        String contentType = file.getContentType();
        if (contentType != null && !PDF_CONTENT_TYPE.equalsIgnoreCase(contentType)
                && !"application/octet-stream".equalsIgnoreCase(contentType)) {
            throw new FileStorageException("Invalid file type. Only PDF documents are supported.");
        }

        verifyPdfHeader(file);

        String storedName = UUID.randomUUID() + ".pdf";
        Path targetPath = this.uploadDir.resolve(storedName).normalize();
        if (!targetPath.startsWith(this.uploadDir)) {
            throw new FileStorageException("Invalid storage destination path.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new FileStorageException("Failed to store resume file. Please try again.", ex);
        }

        return new StoredFile(originalName, storedName, targetPath.toString(), PDF_CONTENT_TYPE, file.getSize());
    }

    public Resource loadAsResource(String storedFileName) {
        try {
            Path filePath = this.uploadDir.resolve(storedFileName).normalize();
            if (!filePath.startsWith(this.uploadDir)) {
                throw new FileStorageException("Invalid file path.");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new FileStorageException("Resume file not found on server.");
        } catch (MalformedURLException ex) {
            throw new FileStorageException("Could not load resume file.", ex);
        }
    }

    public void deleteQuietly(String storedFileName) {
        try {
            Path filePath = this.uploadDir.resolve(storedFileName).normalize();
            if (filePath.startsWith(this.uploadDir)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ex) {
            log.warn("Could not delete resume file {}: {}", storedFileName, ex.getMessage());
        }
    }

    private void verifyPdfHeader(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            byte[] header = new byte[4];
            int bytesRead = in.read(header);
            if (bytesRead < 4
                    || header[0] != PDF_SIGNATURE[0]
                    || header[1] != PDF_SIGNATURE[1]
                    || header[2] != PDF_SIGNATURE[2]
                    || header[3] != PDF_SIGNATURE[3]) {
                throw new FileStorageException("The uploaded file is not a valid PDF document.");
            }
        } catch (IOException ex) {
            throw new FileStorageException("Could not read uploaded file.", ex);
        }
    }

    public record StoredFile(
            String originalFileName,
            String storedFileName,
            String filePath,
            String contentType,
            long fileSize
    ) {
    }
}
