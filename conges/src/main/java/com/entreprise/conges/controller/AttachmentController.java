package com.entreprise.conges.controller;

import com.entreprise.conges.dto.AttachmentDTO;
import com.entreprise.conges.model.Attachment;
import com.entreprise.conges.service.AttachmentService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/attachments")

@CrossOrigin(origins = "http://localhost:4200")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @PostMapping("/upload/{leaveRequestId}")
    public ResponseEntity<AttachmentDTO> uploadFile(
            @PathVariable UUID leaveRequestId,
            @RequestParam("file") MultipartFile file) {
        try {
            AttachmentDTO attachment = attachmentService.uploadFile(leaveRequestId, file);
            return ResponseEntity.ok(attachment);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/leave-request/{leaveRequestId}")
    public ResponseEntity<List<AttachmentDTO>> getAttachmentsByLeaveRequest(@PathVariable UUID leaveRequestId) {
        List<AttachmentDTO> attachments = attachmentService.getAttachmentsByLeaveRequest(leaveRequestId);
        return ResponseEntity.ok(attachments);
    }

    @GetMapping("/download/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<byte[]> downloadFile(@PathVariable UUID id) {
        Attachment attachment = attachmentService.getAttachmentById(id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(attachment.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + attachment.getFileName() + "\"")
                .body(attachment.getFileData());
    }

    @GetMapping("/view/{id}")
    public ResponseEntity<byte[]> viewFile(@PathVariable UUID id) {
        Attachment attachment = attachmentService.getAttachmentById(id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(attachment.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + attachment.getFileName() + "\"")
                .body(attachment.getFileData());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAttachment(@PathVariable UUID id) {
        attachmentService.deleteAttachment(id);
        return ResponseEntity.noContent().build();
    }
}