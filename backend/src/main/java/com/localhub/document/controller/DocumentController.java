package com.localhub.document.controller;

import com.localhub.common.ApiResponse;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.document.entity.DocumentRecord;
import com.localhub.document.repository.DocumentRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {

    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024L * 1024L; // 10 MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "png", "jpg", "jpeg", "webp", "mp4");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "image/png",
            "image/jpeg",
            "image/webp",
            "video/mp4"
    );

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    public DocumentController(DocumentRepository documentRepository, UserRepository userRepository) {
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    public record DocumentResponse(
            Long id,
            String entityType,
            Long entityId,
            String fileName,
            String contentType,
            long fileSize,
            boolean isPublic,
            String uploadedByEmail,
            OffsetDateTime createdAt
    ) {
        public static DocumentResponse from(DocumentRecord d) {
            return new DocumentResponse(
                    d.getId(),
                    d.getEntityType(),
                    d.getEntityId(),
                    d.getFileName(),
                    d.getContentType(),
                    d.getFileSize(),
                    d.isPublic(),
                    d.getUploadedBy() != null ? d.getUploadedBy().getEmail() : null,
                    d.getCreatedAt()
            );
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DocumentResponse>> upload(
            Authentication auth,
            @RequestParam String entityType,
            @RequestParam Long entityId,
            @RequestParam(defaultValue = "false") boolean isPublic,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file cannot be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 10 MB");
        }

        String rawName = file.getOriginalFilename() != null
                ? Path.of(file.getOriginalFilename()).getFileName().toString()
                : "file";
        String sanitizedName = rawName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (sanitizedName.isBlank()) {
            sanitizedName = "file";
        }
        int dotIndex = sanitizedName.lastIndexOf('.');
        String extension = dotIndex >= 0 ? sanitizedName.substring(dotIndex + 1).toLowerCase(Locale.ROOT) : "";
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Unsupported file extension. Allowed: pdf, png, jpg, jpeg, webp, mp4");
        }

        String contentType = file.getContentType() != null
                ? file.getContentType().toLowerCase(Locale.ROOT)
                : "";
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Unsupported content type. Allowed: pdf, png, jpg, jpeg, webp, mp4");
        }

        User uploader = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String key = UUID.randomUUID() + "_" + sanitizedName;
        Path uploadDir = Path.of("uploads").toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);
        Path targetPath = uploadDir.resolve(key).normalize();
        if (!targetPath.startsWith(uploadDir)) {
            throw new IllegalArgumentException("Invalid upload path");
        }
        Files.write(targetPath, file.getBytes());

        DocumentRecord doc = new DocumentRecord();
        doc.setEntityType(entityType.trim().toUpperCase(Locale.ROOT));
        doc.setEntityId(entityId);
        doc.setFileName(sanitizedName);
        doc.setContentType(contentType);
        doc.setFileSize(file.getSize());
        doc.setStorageKey(key);
        doc.setUploadedBy(uploader);
        doc.setPublic(isPublic);

        DocumentRecord saved = documentRepository.save(doc);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Document uploaded", DocumentResponse.from(saved)));
    }

    @GetMapping("/{entityType}/{entityId}")
    public ApiResponse<List<DocumentResponse>> listByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId,
            Authentication auth
    ) {
        List<DocumentResponse> docs = documentRepository
                .findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType.trim().toUpperCase(Locale.ROOT), entityId)
                .stream()
                .filter(d -> d.isPublic() || d.getUploadedBy().getEmail().equals(auth.getName()))
                .map(DocumentResponse::from)
                .toList();
        return ApiResponse.ok("Documents fetched", docs);
    }
}

