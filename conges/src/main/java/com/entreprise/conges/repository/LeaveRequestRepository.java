package com.entreprise.conges.repository;

import com.entreprise.conges.model.LeaveRequest;
import com.entreprise.conges.model.enums.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, UUID> {

    List<LeaveRequest> findByUserId(UUID userId);

    List<LeaveRequest> findByStatus(LeaveStatus status);

    List<LeaveRequest> findByUserIdAndStatus(UUID userId, LeaveStatus status);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.userId = :userId " +
            "AND lr.status = 'VALIDEE' " +
            "AND ((lr.startDate BETWEEN :startDate AND :endDate) " +
            "OR (lr.endDate BETWEEN :startDate AND :endDate) " +
            "OR (:startDate BETWEEN lr.startDate AND lr.endDate))")
    List<LeaveRequest> findOverlappingRequests(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    List<LeaveRequest> findByUserIdOrderByCreatedAtDesc(UUID userId);
}