package com.entreprise.conges.controller;

import com.entreprise.conges.dto.LeaveBalanceDTO;
import com.entreprise.conges.service.AuthService;
import com.entreprise.conges.service.LeaveBalanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequestMapping("/api/leave-balances")

@CrossOrigin(origins = "http://localhost:4200")
public class LeaveBalanceController {

    private final LeaveBalanceService leaveBalanceService;
    private final AuthService authService;

    public LeaveBalanceController(LeaveBalanceService leaveBalanceService, AuthService authService) {
        this.leaveBalanceService = leaveBalanceService;
        this.authService = authService;
    }

    @GetMapping("/me")
    public ResponseEntity<LeaveBalanceDTO> getMyBalance() {
        UUID userId = authService.getCurrentUser().getId();
        int currentYear = LocalDateTime.now().getYear();
        return ResponseEntity.ok(leaveBalanceService.getBalanceByUser(userId, currentYear));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveBalanceDTO> getBalanceByUserId(@PathVariable UUID userId) {
        int currentYear = LocalDateTime.now().getYear();
        return ResponseEntity.ok(leaveBalanceService.getBalanceByUser(userId, currentYear));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LeaveBalanceDTO> updateBalance(
            @PathVariable UUID id,
            @RequestBody LeaveBalanceDTO dto) {
        return ResponseEntity.ok(leaveBalanceService.updateBalance(id, dto));
    }
}