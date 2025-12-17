package com.entreprise.conges.dto;

import com.entreprise.conges.model.enums.LeaveStatus;
import com.entreprise.conges.model.enums.LeaveType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;


@NoArgsConstructor
@AllArgsConstructor

public class LeaveRequestDTO {

    private UUID id;
    private UUID userId;
    private String userFullName;

    @NotNull(message = "Le type de congé est requis")
    private LeaveType type;

    @NotNull(message = "La date de début est requise")
    private LocalDate startDate;

    @NotNull(message = "La date de fin est requise")
    private LocalDate endDate;

    private boolean halfDayStart;
    private boolean halfDayEnd;
    private int totalDays;
    private LeaveStatus status;
    private String reason;
    private String managerComment;
    private String validatedByName;
    private LocalDateTime validatedAt;
    private LocalDateTime createdAt;

    private List<AttachmentDTO> attachments;

    public List<AttachmentDTO> getAttachments() {
        return attachments;
    }

    public void setAttachments(List<AttachmentDTO> attachments) {
        this.attachments = attachments;
    }


    public UUID getId() {
        return id;
    }

    public LeaveRequestDTO setId(UUID id) {
        this.id = id;
        return this;
    }

    public UUID getUserId() {
        return userId;
    }

    public LeaveRequestDTO setUserId(UUID userId) {
        this.userId = userId;
        return this;
    }

    public String getUserFullName() {
        return userFullName;
    }

    public LeaveRequestDTO setUserFullName(String userFullName) {
        this.userFullName = userFullName;
        return this;
    }

    public LeaveType getType() {
        return type;
    }

    public LeaveRequestDTO setType(LeaveType type) {
        this.type = type;
        return this;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LeaveRequestDTO setStartDate(LocalDate startDate) {
        this.startDate = startDate;
        return this;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LeaveRequestDTO setEndDate(LocalDate endDate) {
        this.endDate = endDate;
        return this;
    }

    public boolean isHalfDayStart() {
        return halfDayStart;
    }

    public LeaveRequestDTO setHalfDayStart(boolean halfDayStart) {
        this.halfDayStart = halfDayStart;
        return this;
    }

    public boolean isHalfDayEnd() {
        return halfDayEnd;
    }

    public LeaveRequestDTO setHalfDayEnd(boolean halfDayEnd) {
        this.halfDayEnd = halfDayEnd;
        return this;
    }

    public int getTotalDays() {
        return totalDays;
    }

    public LeaveRequestDTO setTotalDays(int totalDays) {
        this.totalDays = totalDays;
        return this;
    }

    public LeaveStatus getStatus() {
        return status;
    }

    public LeaveRequestDTO setStatus(LeaveStatus status) {
        this.status = status;
        return this;
    }

    public String getReason() {
        return reason;
    }

    public LeaveRequestDTO setReason(String reason) {
        this.reason = reason;
        return this;
    }

    public String getManagerComment() {
        return managerComment;
    }

    public LeaveRequestDTO setManagerComment(String managerComment) {
        this.managerComment = managerComment;
        return this;
    }

    public String getValidatedByName() {
        return validatedByName;
    }

    public LeaveRequestDTO setValidatedByName(String validatedByName) {
        this.validatedByName = validatedByName;
        return this;
    }

    public LocalDateTime getValidatedAt() {
        return validatedAt;
    }

    public LeaveRequestDTO setValidatedAt(LocalDateTime validatedAt) {
        this.validatedAt = validatedAt;
        return this;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LeaveRequestDTO setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
        return this;
    }
}