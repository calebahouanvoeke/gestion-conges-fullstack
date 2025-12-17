package com.entreprise.conges.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;


@NoArgsConstructor
@AllArgsConstructor

public class LeaveBalanceDTO {

    private UUID id;
    private UUID userId;
    private String userFullName;
    private int year;
    private double cpBalance;
    private double rttBalance;
    private double cpUsed;
    private double rttUsed;
    private double cpRemaining;
    private double rttRemaining;


    public UUID getId() {
        return id;
    }

    public LeaveBalanceDTO setId(UUID id) {
        this.id = id;
        return this;
    }

    public UUID getUserId() {
        return userId;
    }

    public LeaveBalanceDTO setUserId(UUID userId) {
        this.userId = userId;
        return this;
    }

    public String getUserFullName() {
        return userFullName;
    }

    public LeaveBalanceDTO setUserFullName(String userFullName) {
        this.userFullName = userFullName;
        return this;
    }

    public int getYear() {
        return year;
    }

    public LeaveBalanceDTO setYear(int year) {
        this.year = year;
        return this;
    }

    public double getCpBalance() {
        return cpBalance;
    }

    public LeaveBalanceDTO setCpBalance(double cpBalance) {
        this.cpBalance = cpBalance;
        return this;
    }

    public double getRttBalance() {
        return rttBalance;
    }

    public LeaveBalanceDTO setRttBalance(double rttBalance) {
        this.rttBalance = rttBalance;
        return this;
    }

    public double getCpUsed() {
        return cpUsed;
    }

    public LeaveBalanceDTO setCpUsed(double cpUsed) {
        this.cpUsed = cpUsed;
        return this;
    }

    public double getRttUsed() {
        return rttUsed;
    }

    public LeaveBalanceDTO setRttUsed(double rttUsed) {
        this.rttUsed = rttUsed;
        return this;
    }

    public double getCpRemaining() {
        return cpRemaining;
    }

    public LeaveBalanceDTO setCpRemaining(double cpRemaining) {
        this.cpRemaining = cpRemaining;
        return this;
    }

    public double getRttRemaining() {
        return rttRemaining;
    }

    public LeaveBalanceDTO setRttRemaining(double rttRemaining) {
        this.rttRemaining = rttRemaining;
        return this;
    }
}