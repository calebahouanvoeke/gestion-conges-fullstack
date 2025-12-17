package com.entreprise.conges.service;

import com.entreprise.conges.dto.LeaveBalanceDTO;
import com.entreprise.conges.exception.ResourceNotFoundException;
import com.entreprise.conges.model.LeaveBalance;
import com.entreprise.conges.model.User;
import com.entreprise.conges.model.enums.LeaveType;
import com.entreprise.conges.repository.LeaveBalanceRepository;
import com.entreprise.conges.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service

public class LeaveBalanceService {

    private final LeaveBalanceRepository leaveBalanceRepository;
    private final UserRepository userRepository;

    public LeaveBalanceService(LeaveBalanceRepository leaveBalanceRepository, UserRepository userRepository) {
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.userRepository = userRepository;
    }

    public LeaveBalanceDTO getBalanceByUser(UUID userId, int year) {
        LeaveBalance balance = leaveBalanceRepository.findByUserIdAndYear(userId, year)
                .orElseGet(() -> initializeYearlyBalance(userId, year));
        return convertToDTO(balance);
    }

    @Transactional
    public LeaveBalanceDTO updateBalance(UUID id, LeaveBalanceDTO dto) {
        LeaveBalance balance = leaveBalanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Balance not found with id: " + id));

        balance.setCpBalance(dto.getCpBalance());
        balance.setRttBalance(dto.getRttBalance());
        balance.setCpUsed(dto.getCpUsed());
        balance.setRttUsed(dto.getRttUsed());

        LeaveBalance updated = leaveBalanceRepository.save(balance);
        return convertToDTO(updated);
    }

    @Transactional
    public void deductBalance(UUID userId, LeaveType type, double days) {
        int currentYear = LocalDateTime.now().getYear();
        LeaveBalance balance = leaveBalanceRepository.findByUserIdAndYear(userId, currentYear)
                .orElseGet(() -> initializeYearlyBalance(userId, currentYear));

        if (type == LeaveType.CP) {
            balance.setCpUsed(balance.getCpUsed() + days);
        } else if (type == LeaveType.RTT) {
            balance.setRttUsed(balance.getRttUsed() + days);
        }

        leaveBalanceRepository.save(balance);
    }

    @Transactional
    public void restoreBalance(UUID userId, LeaveType type, double days) {
        int currentYear = LocalDateTime.now().getYear();
        LeaveBalance balance = leaveBalanceRepository.findByUserIdAndYear(userId, currentYear)
                .orElseThrow(() -> new ResourceNotFoundException("Balance not found"));

        if (type == LeaveType.CP) {
            balance.setCpUsed(Math.max(0, balance.getCpUsed() - days));
        } else if (type == LeaveType.RTT) {
            balance.setRttUsed(Math.max(0, balance.getRttUsed() - days));
        }

        leaveBalanceRepository.save(balance);
    }

    @Transactional
    public LeaveBalance initializeYearlyBalance(UUID userId, int year) {
        LeaveBalance balance = new LeaveBalance();
        balance.setUserId(userId);
        balance.setYear(year);
        balance.setCpBalance(25.0);  // 25 jours de CP par défaut
        balance.setRttBalance(12.0); // 12 jours de RTT par défaut
        balance.setCpUsed(0.0);
        balance.setRttUsed(0.0);


        return leaveBalanceRepository.save(balance);
    }

    private LeaveBalanceDTO convertToDTO(LeaveBalance balance) {
        User user = userRepository.findById(balance.getUserId())
                .orElse(null);

        LeaveBalanceDTO dto = new LeaveBalanceDTO();
        dto.setId(balance.getId());
        dto.setUserId(balance.getUserId());
        dto.setUserFullName(user != null ? user.getFullName() : "Unknown");
        dto.setYear(balance.getYear());
        dto.setCpBalance(balance.getCpBalance());
        dto.setRttBalance(balance.getRttBalance());
        dto.setCpUsed(balance.getCpUsed());
        dto.setRttUsed(balance.getRttUsed());
        dto.setCpRemaining(balance.getRemainingCP());
        dto.setRttRemaining(balance.getRemainingRTT());

        return dto;
    }
}