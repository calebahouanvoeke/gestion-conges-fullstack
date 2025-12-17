package com.entreprise.conges.service;

import com.entreprise.conges.dto.AttachmentDTO;
import com.entreprise.conges.dto.LeaveRequestDTO;
import com.entreprise.conges.exception.BadRequestException;
import com.entreprise.conges.exception.ResourceNotFoundException;
import com.entreprise.conges.model.LeaveRequest;
import com.entreprise.conges.model.User;
import com.entreprise.conges.model.enums.LeaveStatus;
import com.entreprise.conges.model.enums.LeaveType;
import com.entreprise.conges.repository.LeaveRequestRepository;
import com.entreprise.conges.repository.UserRepository;
import org.slf4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import java.util.stream.Collectors;

@Service

public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceService leaveBalanceService;
    private final UserRepository userRepository;

    private final AttachmentService attachmentService;

    private final EmailService emailService;
    public  Logger logger;



    public LeaveRequestService(LeaveRequestRepository leaveRequestRepository, LeaveBalanceService leaveBalanceService,
                               UserRepository userRepository, AttachmentService attachmentService, EmailService emailService) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceService = leaveBalanceService;
        this.userRepository = userRepository;
        this.attachmentService = attachmentService;
        this.emailService = emailService;

    }

    @Transactional
    public LeaveRequestDTO createRequest(LeaveRequestDTO dto, UUID userId) {
        // Validation des dates
        if (dto.getStartDate().isAfter(dto.getEndDate())) {
            throw new BadRequestException("La date de début doit être avant la date de fin");
        }

        // Vérifier les chevauchements
        List<LeaveRequest> overlapping = leaveRequestRepository.findOverlappingRequests(
                userId, dto.getStartDate(), dto.getEndDate()
        );
        if (!overlapping.isEmpty()) {
            throw new BadRequestException("Vous avez déjà des congés validés sur cette période");
        }

        // Calculer le nombre de jours
        int totalDays = calculateBusinessDays(dto.getStartDate(), dto.getEndDate());
        if (dto.isHalfDayStart()) totalDays -= 0.5;
        if (dto.isHalfDayEnd()) totalDays -= 0.5;

        // Vérifier le solde si CP ou RTT
        if (dto.getType() == LeaveType.CP || dto.getType() == LeaveType.RTT) {
            int currentYear = LocalDateTime.now().getYear();
            var balance = leaveBalanceService.getBalanceByUser(userId, currentYear);

            double remaining = dto.getType() == LeaveType.CP ?
                    balance.getCpRemaining() : balance.getRttRemaining();

            if (remaining < totalDays) {
                throw new BadRequestException("Solde insuffisant pour ce type de congé");
            }
        }

        LeaveRequest request = new LeaveRequest();
        request.setUserId(userId);
        request.setType(dto.getType());
        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setHalfDayStart(dto.isHalfDayStart());
        request.setHalfDayEnd(dto.isHalfDayEnd());
        request.setStatus(LeaveStatus.EN_ATTENTE);
        request.setReason(dto.getReason());

        LeaveRequest saved = leaveRequestRepository.save(request);
        LeaveRequestDTO savedDTO = convertToDTO(saved, totalDays);


        try {
            User employee = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            // Notification à l'employé (confirmation)
            emailService.sendRequestConfirmation(employee, savedDTO);

            // Notification au manager si l'employé en a un
            if (employee.getManagerId() != null) {
                User manager = userRepository.findById(employee.getManagerId())
                        .orElse(null);
                if (manager != null) {
                    emailService.sendNewRequestNotification(manager, employee, savedDTO);
                }
            }
        } catch (Exception e) {
            // On ne bloque pas la création si l'email échoue
            logger.error("Error sending email notifications", e);
        }

        return savedDTO;





    }

    public List<LeaveRequestDTO> getMyRequests(UUID userId) {
        return leaveRequestRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(request -> convertToDTO(request, calculateBusinessDays(request.getStartDate(), request.getEndDate())))
                .collect(Collectors.toList());
    }

    public LeaveRequestDTO getRequestById(UUID id) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + id));
        int totalDays = calculateBusinessDays(request.getStartDate(), request.getEndDate());
        return convertToDTO(request, totalDays);
    }

    @Transactional
    public LeaveRequestDTO updateRequest(UUID id, LeaveRequestDTO dto) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + id));

        if (request.getStatus() != LeaveStatus.EN_ATTENTE) {
            throw new BadRequestException("Seules les demandes en attente peuvent être modifiées");
        }

        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setType(dto.getType());
        request.setReason(dto.getReason());
        request.setHalfDayStart(dto.isHalfDayStart());
        request.setHalfDayEnd(dto.isHalfDayEnd());

        LeaveRequest updated = leaveRequestRepository.save(request);
        int totalDays = calculateBusinessDays(updated.getStartDate(), updated.getEndDate());
        return convertToDTO(updated, totalDays);
    }

    @Transactional
    public void cancelRequest(UUID id) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + id));

        if (request.getStatus() != LeaveStatus.EN_ATTENTE) {
            throw new BadRequestException("Seules les demandes en attente peuvent être annulées");
        }

        request.setStatus(LeaveStatus.ANNULEE);
        leaveRequestRepository.save(request);
    }
    public List<LeaveRequestDTO> getPendingRequests(UUID managerId) {
        // Récupérer les employés du manager
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<UUID> teamIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());

        return leaveRequestRepository.findByStatus(LeaveStatus.EN_ATTENTE).stream()
                .filter(request -> teamIds.contains(request.getUserId()))
                .map(request -> convertToDTO(request, calculateBusinessDays(request.getStartDate(), request.getEndDate())))
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestDTO approveRequest(UUID id, String comment, UUID managerId) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + id));

        if (request.getStatus() != LeaveStatus.EN_ATTENTE) {
            throw new BadRequestException("Seules les demandes en attente peuvent être validées");
        }

        int totalDays = calculateBusinessDays(request.getStartDate(), request.getEndDate());

        // Déduire du solde
        if (request.getType() == LeaveType.CP || request.getType() == LeaveType.RTT) {
            leaveBalanceService.deductBalance(request.getUserId(), request.getType(), totalDays);
        }

        request.setStatus(LeaveStatus.VALIDEE);
        request.setManagerComment(comment);
        request.setValidatedBy(managerId);
        request.setValidatedAt(LocalDateTime.now());

        LeaveRequest updated = leaveRequestRepository.save(request);
        LeaveRequestDTO updatedDTO = convertToDTO(updated, totalDays);

        // NOUVEAU: Notification à l'employé
        try {
            User employee = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            User manager = userRepository.findById(managerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));

            emailService.sendApprovalNotification(employee, manager, updatedDTO, comment);
        } catch (Exception e) {
            logger.error("Error sending approval notification", e);
        }

        return updatedDTO;
    }

    @Transactional
    public LeaveRequestDTO rejectRequest(UUID id, String comment, UUID managerId) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + id));

        if (request.getStatus() != LeaveStatus.EN_ATTENTE) {
            throw new BadRequestException("Seules les demandes en attente peuvent être rejetées");
        }

        request.setStatus(LeaveStatus.REJETEE);
        request.setManagerComment(comment);
        request.setValidatedBy(managerId);
        request.setValidatedAt(LocalDateTime.now());

        LeaveRequest updated = leaveRequestRepository.save(request);
        int totalDays = calculateBusinessDays(updated.getStartDate(), updated.getEndDate());
        LeaveRequestDTO updatedDTO = convertToDTO(updated, totalDays);

        // NOUVEAU: Notification à l'employé
        try {
            User employee = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            User manager = userRepository.findById(managerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));

            emailService.sendRejectionNotification(employee, manager, updatedDTO, comment);
        } catch (Exception e) {
            logger.error("Error sending rejection notification", e);
        }

        return updatedDTO;
    }

    public List<LeaveRequestDTO> getTeamRequests(UUID managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<UUID> teamIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());

        return leaveRequestRepository.findAll().stream()
                .filter(request -> teamIds.contains(request.getUserId()))
                .map(request -> convertToDTO(request, calculateBusinessDays(request.getStartDate(), request.getEndDate())))
                .collect(Collectors.toList());
    }

    public int calculateBusinessDays(LocalDate startDate, LocalDate endDate) {
        int businessDays = 0;
        LocalDate current = startDate;

        while (!current.isAfter(endDate)) {
            DayOfWeek day = current.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                businessDays++;
            }
            current = current.plusDays(1);
        }

        return businessDays;
    }

    private LeaveRequestDTO convertToDTO(LeaveRequest request, int totalDays) {
        User user = userRepository.findById(request.getUserId()).orElse(null);
        User validator = request.getValidatedBy() != null ?
                userRepository.findById(request.getValidatedBy()).orElse(null) : null;

        LeaveRequestDTO dto = new LeaveRequestDTO();
        dto.setId(request.getId());
        dto.setUserId(request.getUserId());
        dto.setUserFullName(user != null ? user.getFullName() : "Unknown");
        dto.setType(request.getType());
        dto.setStartDate(request.getStartDate());
        dto.setEndDate(request.getEndDate());
        dto.setHalfDayStart(request.isHalfDayStart());
        dto.setHalfDayEnd(request.isHalfDayEnd());
        dto.setTotalDays(totalDays);
        dto.setStatus(request.getStatus());
        dto.setReason(request.getReason());
        dto.setManagerComment(request.getManagerComment());
        dto.setValidatedByName(validator != null ? validator.getFullName() : null);
        dto.setValidatedAt(request.getValidatedAt());
        dto.setCreatedAt(request.getCreatedAt());

        List<AttachmentDTO> attachments = attachmentService.getAttachmentsByLeaveRequest(request.getId());
        dto.setAttachments(attachments);

        return dto;
    }
}