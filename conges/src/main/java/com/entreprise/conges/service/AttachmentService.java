package com.entreprise.conges.service;

import com.entreprise.conges.dto.AttachmentDTO;
import com.entreprise.conges.model.Attachment;
import com.entreprise.conges.repository.AttachmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service

public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final AuthService authService;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final List<String> ALLOWED_TYPES = List.of(
            "application/pdf",
            "image/jpeg",
            "image/jpg",
            "image/png",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    public AttachmentService(AttachmentRepository attachmentRepository, AuthService authService) {
        this.attachmentRepository = attachmentRepository;
        this.authService = authService;
    }

    @Transactional
    public AttachmentDTO uploadFile(UUID leaveRequestId, MultipartFile file) throws IOException {
        // Validation
        if (file.isEmpty()) {
            throw new RuntimeException("Le fichier est vide");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException("Le fichier est trop volumineux (max 5MB)");
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new RuntimeException("Type de fichier non autorisé. Formats acceptés : PDF, JPG, PNG, DOC, DOCX");
        }

        String currentUserEmail = authService.getCurrentUser().getEmail();

        // SANS BUILDER - Construction manuelle
        Attachment attachment = new Attachment();
        attachment.setLeaveRequestId(leaveRequestId);
        attachment.setFileName(file.getOriginalFilename());
        attachment.setFileType(file.getContentType());
        attachment.setFileSize(file.getSize());
        attachment.setFileData(file.getBytes());
        attachment.setUploadedAt(LocalDateTime.now());
        attachment.setUploadedBy(currentUserEmail);

        Attachment saved = attachmentRepository.save(attachment);
        return convertToDTO(saved);
    }

    public List<AttachmentDTO> getAttachmentsByLeaveRequest(UUID leaveRequestId) {
        return attachmentRepository.findByLeaveRequestId(leaveRequestId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Attachment getAttachmentById(UUID id) {
        return attachmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pièce jointe non trouvée"));
    }

    @Transactional
    public void deleteAttachment(UUID id) {
        attachmentRepository.deleteById(id);
    }

    private AttachmentDTO convertToDTO(Attachment attachment) {

        AttachmentDTO dto = new AttachmentDTO();
        dto.setId(attachment.getId());
        dto.setLeaveRequestId(attachment.getLeaveRequestId());
        dto.setFileName(attachment.getFileName());
        dto.setFileType(attachment.getFileType());
        dto.setFileSize(attachment.getFileSize());
        dto.setUploadedAt(attachment.getUploadedAt());
        dto.setUploadedBy(attachment.getUploadedBy());
        return dto;
    }
}