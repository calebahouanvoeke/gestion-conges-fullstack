package com.entreprise.conges.model;

import com.entreprise.conges.model.enums.LeaveStatus;
import com.entreprise.conges.model.enums.LeaveType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "leave_requests")

@NoArgsConstructor
@AllArgsConstructor

public class LeaveRequest extends BaseEntity {

    @Column(nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeaveType type;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(nullable = false)
    private boolean halfDayStart;

    @Column(nullable = false)
    private boolean halfDayEnd;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeaveStatus status;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(columnDefinition = "TEXT")
    private String managerComment;

    private UUID validatedBy;

    private LocalDateTime validatedAt;

    public boolean isEditable() {
        return status == LeaveStatus.EN_ATTENTE;
    }

    public boolean canBeCancelled() {
        return status == LeaveStatus.EN_ATTENTE || status == LeaveStatus.VALIDEE;
    }


    public UUID getUserId() {
        return userId;
    }

    public LeaveRequest setUserId(UUID userId) {
        this.userId = userId;
        return this;
    }

    public LeaveType getType() {
        return type;
    }

    public LeaveRequest setType(LeaveType type) {
        this.type = type;
        return this;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LeaveRequest setStartDate(LocalDate startDate) {
        this.startDate = startDate;
        return this;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LeaveRequest setEndDate(LocalDate endDate) {
        this.endDate = endDate;
        return this;
    }

    public boolean isHalfDayStart() {
        return halfDayStart;
    }

    public LeaveRequest setHalfDayStart(boolean halfDayStart) {
        this.halfDayStart = halfDayStart;
        return this;
    }

    public boolean isHalfDayEnd() {
        return halfDayEnd;
    }

    public LeaveRequest setHalfDayEnd(boolean halfDayEnd) {
        this.halfDayEnd = halfDayEnd;
        return this;
    }

    public LeaveStatus getStatus() {
        return status;
    }

    public LeaveRequest setStatus(LeaveStatus status) {
        this.status = status;
        return this;
    }

    public String getReason() {
        return reason;
    }

    public LeaveRequest setReason(String reason) {
        this.reason = reason;
        return this;
    }

    public String getManagerComment() {
        return managerComment;
    }

    public LeaveRequest setManagerComment(String managerComment) {
        this.managerComment = managerComment;
        return this;
    }

    public UUID getValidatedBy() {
        return validatedBy;
    }

    public LeaveRequest setValidatedBy(UUID validatedBy) {
        this.validatedBy = validatedBy;
        return this;
    }

    public LocalDateTime getValidatedAt() {
        return validatedAt;
    }

    public LeaveRequest setValidatedAt(LocalDateTime validatedAt) {
        this.validatedAt = validatedAt;
        return this;
    }
}