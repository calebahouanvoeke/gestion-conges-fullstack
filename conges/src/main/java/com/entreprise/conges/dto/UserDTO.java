package com.entreprise.conges.dto;

import com.entreprise.conges.model.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class UserDTO {
    private UUID id;

    @NotBlank(message = "L'email est requis")
    @Email(message = "Email invalide")
    private String email;

    private String password; // Seulement pour la création

    @NotBlank(message = "Le prénom est requis")
    private String firstName;

    @NotBlank(message = "Le nom est requis")
    private String lastName;

    @NotNull(message = "Le rôle est requis")
    private Role role;

    private UUID managerId;
    private String managerName;

    // Constructeurs
    public UserDTO() {
    }

    public UserDTO(UUID id, String email, String password, String firstName,
                   String lastName, Role role, UUID managerId, String managerName) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
        this.managerId = managerId;
        this.managerName = managerName;
    }

    public UUID getId() {
        return id;
    }

    public UserDTO setId(UUID id) {
        this.id = id;
        return this;
    }

    public String getEmail() {
        return email;
    }

    public UserDTO setEmail(String email) {
        this.email = email;
        return this;
    }

    public String getPassword() {
        return password;
    }

    public UserDTO setPassword(String password) {
        this.password = password;
        return this;
    }

    public String getFirstName() {
        return firstName;
    }

    public UserDTO setFirstName(String firstName) {
        this.firstName = firstName;
        return this;
    }

    public String getLastName() {
        return lastName;
    }

    public UserDTO setLastName(String lastName) {
        this.lastName = lastName;
        return this;
    }

    public Role getRole() {
        return role;
    }

    public UserDTO setRole(Role role) {
        this.role = role;
        return this;
    }

    public UUID getManagerId() {
        return managerId;
    }

    public UserDTO setManagerId(UUID managerId) {
        this.managerId = managerId;
        return this;
    }

    public String getManagerName() {
        return managerName;
    }

    public UserDTO setManagerName(String managerName) {
        this.managerName = managerName;
        return this;
    }
}