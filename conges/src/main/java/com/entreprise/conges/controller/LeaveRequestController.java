package com.entreprise.conges.controller;

import com.entreprise.conges.dto.LeaveRequestDTO;
import com.entreprise.conges.service.AuthService;
import com.entreprise.conges.service.LeaveRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/leave-requests")
@CrossOrigin(origins = "http://localhost:4200")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;
    private final AuthService authService;

    public LeaveRequestController(LeaveRequestService leaveRequestService, AuthService authService) {
        this.leaveRequestService = leaveRequestService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequestDTO>> getMyRequests() {
        UUID userId = authService.getCurrentUser().getId();
        return ResponseEntity.ok(leaveRequestService.getMyRequests(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeaveRequestDTO> getRequestById(@PathVariable UUID id) {
        return ResponseEntity.ok(leaveRequestService.getRequestById(id));
    }

    @PostMapping
    public ResponseEntity<LeaveRequestDTO> createRequest(@Valid @RequestBody LeaveRequestDTO dto) {
        UUID userId = authService.getCurrentUser().getId();
        return ResponseEntity.ok(leaveRequestService.createRequest(dto, userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LeaveRequestDTO> updateRequest(
            @PathVariable UUID id,
            @Valid @RequestBody LeaveRequestDTO dto) {
        return ResponseEntity.ok(leaveRequestService.updateRequest(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelRequest(@PathVariable UUID id) {
        leaveRequestService.cancelRequest(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingRequests() {
        UUID managerId = authService.getCurrentUser().getId();
        return ResponseEntity.ok(leaveRequestService.getPendingRequests(managerId));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestDTO> approveRequest(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        UUID managerId = authService.getCurrentUser().getId();
        String comment = body.get("comment");
        return ResponseEntity.ok(leaveRequestService.approveRequest(id, comment, managerId));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestDTO> rejectRequest(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        UUID managerId = authService.getCurrentUser().getId();
        String comment = body.get("comment");
        return ResponseEntity.ok(leaveRequestService.rejectRequest(id, comment, managerId));
    }

    @GetMapping("/team")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestDTO>> getTeamRequests() {
        UUID managerId = authService.getCurrentUser().getId();
        return ResponseEntity.ok(leaveRequestService.getTeamRequests(managerId));
    }
}