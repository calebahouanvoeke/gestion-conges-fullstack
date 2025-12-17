package com.entreprise.conges.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "leave_balances", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "year"})
})

@NoArgsConstructor
@AllArgsConstructor

public class LeaveBalance extends BaseEntity {

    @Column(nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private int year;

    @Column(nullable = false)
    private double cpBalance;

    @Column(nullable = false)
    private double rttBalance;

    @Column(nullable = false)
    private double cpUsed;

    @Column(nullable = false)
    private double rttUsed;

    public double getRemainingCP() {
        return cpBalance - cpUsed;
    }

    public double getRemainingRTT() {
        return rttBalance - rttUsed;
    }

    public boolean hasSufficientBalance(String type, double days) {
        if ("CP".equals(type)) {
            return getRemainingCP() >= days;
        } else if ("RTT".equals(type)) {
            return getRemainingRTT() >= days;
        }
        return true; // Pas de vérification pour les autres types
    }


    public UUID getUserId() {
        return userId;
    }

    public LeaveBalance setUserId(UUID userId) {
        this.userId = userId;
        return this;
    }

    public int getYear() {
        return year;
    }

    public LeaveBalance setYear(int year) {
        this.year = year;
        return this;
    }

    public double getCpBalance() {
        return cpBalance;
    }

    public LeaveBalance setCpBalance(double cpBalance) {
        this.cpBalance = cpBalance;
        return this;
    }

    public double getRttBalance() {
        return rttBalance;
    }

    public LeaveBalance setRttBalance(double rttBalance) {
        this.rttBalance = rttBalance;
        return this;
    }

    public double getCpUsed() {
        return cpUsed;
    }

    public LeaveBalance setCpUsed(double cpUsed) {
        this.cpUsed = cpUsed;
        return this;
    }

    public double getRttUsed() {
        return rttUsed;
    }

    public LeaveBalance setRttUsed(double rttUsed) {
        this.rttUsed = rttUsed;
        return this;
    }
}