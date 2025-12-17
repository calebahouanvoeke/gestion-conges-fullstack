package com.entreprise.conges.controller;

import com.entreprise.conges.dto.UserDTO;
import com.entreprise.conges.model.User;
import com.entreprise.conges.repository.UserRepository;
import com.entreprise.conges.service.AuthService;
import com.entreprise.conges.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserService userService;
    private final AuthService authService;

    private final UserRepository userRepository ;

    private final PasswordEncoder passwordEncoder ;

    public UserController(UserService userService, AuthService authService, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.authService = authService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable UUID id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> createUser(@Valid @RequestBody UserDTO userDTO) {
        return ResponseEntity.ok(userService.createUser(userDTO));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> updateUser(@PathVariable UUID id, @Valid @RequestBody UserDTO userDTO) {
        return ResponseEntity.ok(userService.updateUser(id, userDTO));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/team")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<UserDTO>> getTeamMembers() {
        UUID managerId = authService.getCurrentUser().getId();
        return ResponseEntity.ok(userService.getTeamMembers(managerId));
    }


    @PutMapping("/me")
    public ResponseEntity<UserDTO> updateMyProfile(@RequestBody Map<String, String> userData) {
        User currentUser = authService.getCurrentUser();
        UserDTO updated = userService.updateMyProfile(currentUser, userData);
        return ResponseEntity.ok(updated);
    }


    @PostMapping("/me/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> passwordData) {
        User currentUser = authService.getCurrentUser();

        String currentPassword = passwordData.get("currentPassword");
        String newPassword = passwordData.get("newPassword");

        // Vérifier l'ancien mot de passe
        if (!passwordEncoder.matches(currentPassword, currentUser.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mot de passe actuel incorrect"));
        }

        // Mettre à jour avec le nouveau
        currentUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(currentUser);

        return ResponseEntity.ok(Map.of("message", "Mot de passe modifié avec succès"));
    }
}