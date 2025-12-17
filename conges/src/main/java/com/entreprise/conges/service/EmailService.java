package com.entreprise.conges.service;

import com.entreprise.conges.dto.LeaveRequestDTO;
import com.entreprise.conges.model.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.UnsupportedEncodingException;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.email.from}")
    private String fromEmail;

    @Value("${app.email.from-name}")
    private String fromName;

    @Value("${app.email.enabled:true}")
    private boolean emailEnabled;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    /**
     * Notifie le manager qu'une nouvelle demande a été créée
     */
    @Async
    public void sendNewRequestNotification(User manager, User employee, LeaveRequestDTO request) {
        if (!emailEnabled) {
            logger.info("Email disabled. Skipping notification to manager {}", manager.getEmail());
            return;
        }

        try {
            Context context = new Context(Locale.FRENCH);
            context.setVariable("managerName", manager.getFirstName());
            context.setVariable("employeeName", employee.getFullName());
            context.setVariable("leaveType", getLeaveTypeLabel(request.getType().name()));
            context.setVariable("startDate", request.getStartDate().format(DATE_FORMATTER));
            context.setVariable("endDate", request.getEndDate().format(DATE_FORMATTER));
            context.setVariable("totalDays", request.getTotalDays());
            context.setVariable("reason", request.getReason());
            context.setVariable("requestUrl", frontendUrl + "/manager/pending-requests");

            String htmlContent = templateEngine.process("email/new-request", context);

            sendEmail(
                    manager.getEmail(),
                    "Nouvelle demande de congé - " + employee.getFullName(),
                    htmlContent
            );

            logger.info("New request notification sent to manager: {}", manager.getEmail());

        } catch (Exception e) {
            logger.error("Error sending new request notification to manager: {}", manager.getEmail(), e);
        }
    }

    /**
     * Envoie une confirmation à l'employé que sa demande a été créée
     */
    @Async
    public void sendRequestConfirmation(User employee, LeaveRequestDTO request) {
        if (!emailEnabled) {
            logger.info("Email disabled. Skipping confirmation to employee {}", employee.getEmail());
            return;
        }

        try {
            Context context = new Context(Locale.FRENCH);
            context.setVariable("employeeName", employee.getFirstName());
            context.setVariable("leaveType", getLeaveTypeLabel(request.getType().name()));
            context.setVariable("startDate", request.getStartDate().format(DATE_FORMATTER));
            context.setVariable("endDate", request.getEndDate().format(DATE_FORMATTER));
            context.setVariable("totalDays", request.getTotalDays());
            context.setVariable("reason", request.getReason());
            context.setVariable("requestUrl", frontendUrl + "/employee/my-requests");

            String htmlContent = templateEngine.process("email/request-created", context);

            sendEmail(
                    employee.getEmail(),
                    "Confirmation de votre demande de congé",
                    htmlContent
            );

            logger.info("Request confirmation sent to employee: {}", employee.getEmail());

        } catch (Exception e) {
            logger.error("Error sending confirmation to employee: {}", employee.getEmail(), e);
        }
    }

    /**
     * Notifie l'employé que sa demande a été approuvée
     */
    @Async
    public void sendApprovalNotification(User employee, User manager, LeaveRequestDTO request, String comment) {
        if (!emailEnabled) {
            logger.info("Email disabled. Skipping approval notification to {}", employee.getEmail());
            return;
        }

        try {
            Context context = new Context(Locale.FRENCH);
            context.setVariable("employeeName", employee.getFirstName());
            context.setVariable("managerName", manager.getFullName());
            context.setVariable("leaveType", getLeaveTypeLabel(request.getType().name()));
            context.setVariable("startDate", request.getStartDate().format(DATE_FORMATTER));
            context.setVariable("endDate", request.getEndDate().format(DATE_FORMATTER));
            context.setVariable("totalDays", request.getTotalDays());
            context.setVariable("comment", comment != null ? comment : "");
            context.setVariable("hasComment", comment != null && !comment.isEmpty());
            context.setVariable("requestUrl", frontendUrl + "/employee/my-requests");

            String htmlContent = templateEngine.process("email/request-approved", context);

            sendEmail(
                    employee.getEmail(),
                    "✅ Votre demande de congé a été approuvée",
                    htmlContent
            );

            logger.info("Approval notification sent to employee: {}", employee.getEmail());

        } catch (Exception e) {
            logger.error("Error sending approval notification to employee: {}", employee.getEmail(), e);
        }
    }

    /**
     * Notifie l'employé que sa demande a été rejetée
     */
    @Async
    public void sendRejectionNotification(User employee, User manager, LeaveRequestDTO request, String comment) {
        if (!emailEnabled) {
            logger.info("Email disabled. Skipping rejection notification to {}", employee.getEmail());
            return;
        }

        try {
            Context context = new Context(Locale.FRENCH);
            context.setVariable("employeeName", employee.getFirstName());
            context.setVariable("managerName", manager.getFullName());
            context.setVariable("leaveType", getLeaveTypeLabel(request.getType().name()));
            context.setVariable("startDate", request.getStartDate().format(DATE_FORMATTER));
            context.setVariable("endDate", request.getEndDate().format(DATE_FORMATTER));
            context.setVariable("totalDays", request.getTotalDays());
            context.setVariable("comment", comment != null ? comment : "Aucune raison spécifiée");
            context.setVariable("requestUrl", frontendUrl + "/employee/new-request");

            String htmlContent = templateEngine.process("email/request-rejected", context);

            sendEmail(
                    employee.getEmail(),
                    "❌ Votre demande de congé a été rejetée",
                    htmlContent
            );

            logger.info("Rejection notification sent to employee: {}", employee.getEmail());

        } catch (Exception e) {
            logger.error("Error sending rejection notification to employee: {}", employee.getEmail(), e);
        }
    }

    /**
     * Méthode générique pour envoyer un email
     */
    private void sendEmail(String to, String subject, String htmlContent) throws MessagingException, UnsupportedEncodingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail, fromName);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true); // true = HTML

        mailSender.send(message);
    }

    /**
     * Convertit le type de congé en label français
     */
    private String getLeaveTypeLabel(String type) {
        return switch (type) {
            case "CP" -> "Congés Payés";
            case "RTT" -> "RTT";
            case "SANS_SOLDE" -> "Sans Solde";
            case "EXCEPTIONNEL" -> "Congé Exceptionnel";
            case "MALADIE" -> "Congé Maladie";
            default -> type;
        };
    }
}