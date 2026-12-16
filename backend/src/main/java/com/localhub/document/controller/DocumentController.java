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
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    public DocumentController(DocumentRepository documentRepository, UserRepository userRepository) {
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DocumentRecord>> upload(
            Authentication auth,
            @RequestParam String entityType,
            @RequestParam Long entityId,
            @RequestParam(defaultValue = "false") boolean isPublic,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        User uploader = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String originalName = file.getOriginalFilename() != null
                ? Path.of(file.getOriginalFilename()).getFileName().toString()
                : "file";
        String key = UUID.randomUUID() + "_" + originalName;
        Path uploadDir = Path.of("uploads");
        Files.createDirectories(uploadDir);
        Files.write(uploadDir.resolve(key), file.getBytes());

        DocumentRecord doc = new DocumentRecord();
        doc.setEntityType(entityType.trim().toUpperCase());
        doc.setEntityId(entityId);
        doc.setFileName(originalName);
        doc.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
        doc.setFileSize(file.getSize());
        doc.setStorageKey(key);
        doc.setUploadedBy(uploader);
        doc.setPublic(isPublic);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Document uploaded", documentRepository.save(doc)));
    }

    @GetMapping("/{entityType}/{entityId}")
    public ApiResponse<List<DocumentRecord>> listByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId,
            Authentication auth
    ) {
        List<DocumentRecord> docs = documentRepository
                .findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType.trim().toUpperCase(), entityId)
                .stream()
                .filter(d -> d.isPublic() || d.getUploadedBy().getEmail().equals(auth.getName()))
                .toList();
        return ApiResponse.ok("Documents fetched", docs);
    }
}

