package com.entreprise.conges.repository;

import com.entreprise.conges.model.User;
import com.entreprise.conges.model.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    List<User> findByRole(Role role);

    List<User> findByManagerId(UUID managerId);

    boolean existsByEmail(String email);
}