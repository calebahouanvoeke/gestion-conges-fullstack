package com.entreprise.conges.service;

import com.entreprise.conges.security.JwtTokenProvider;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SessionManagementService {

    private final Map<String, SessionInfo> activeSessions = new ConcurrentHashMap<>();
    private final JwtTokenProvider tokenProvider;

    // Durée d'inactivité avant expiration (30 minutes par défaut)
    private static final Duration INACTIVITY_TIMEOUT = Duration.ofMinutes(30);

    public SessionManagementService(JwtTokenProvider tokenProvider) {
        this.tokenProvider = tokenProvider;
    }

    /**
     * Enregistre ou met à jour l'activité d'un utilisateur
     */
    public void updateUserActivity(UUID userId) {
        activeSessions.put(userId.toString(), new SessionInfo(LocalDateTime.now()));
    }

    /**
     * Vérifie si la session de l'utilisateur est toujours active
     */
    public boolean isSessionActive(UUID userId) {
        SessionInfo session = activeSessions.get(userId.toString());
        if (session == null) {
            return false;
        }

        Duration inactivityDuration = Duration.between(session.lastActivity, LocalDateTime.now());

        if (inactivityDuration.compareTo(INACTIVITY_TIMEOUT) > 0) {
            // Session expirée, on la supprime
            activeSessions.remove(userId.toString());
            return false;
        }

        return true;
    }

    /**
     * Invalide la session d'un utilisateur (logout)
     */
    public void invalidateSession(UUID userId) {
        activeSessions.remove(userId.toString());
    }

    /**
     * Nettoie les sessions expirées (à exécuter périodiquement)
     */
    public void cleanExpiredSessions() {
        LocalDateTime now = LocalDateTime.now();
        activeSessions.entrySet().removeIf(entry -> {
            Duration inactivityDuration = Duration.between(entry.getValue().lastActivity, now);
            return inactivityDuration.compareTo(INACTIVITY_TIMEOUT) > 0;
        });
    }

    private static class SessionInfo {
        private final LocalDateTime lastActivity;

        public SessionInfo(LocalDateTime lastActivity) {
            this.lastActivity = lastActivity;
        }
    }
}