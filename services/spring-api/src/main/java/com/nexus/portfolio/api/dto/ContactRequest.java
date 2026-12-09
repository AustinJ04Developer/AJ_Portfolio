package com.nexus.portfolio.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 160)
    String name,

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    @Size(max = 180)
    String email,

    @NotBlank(message = "Subject is required")
    @Size(min = 3, max = 240)
    String subject,

    @NotBlank(message = "Message is required")
    @Size(min = 10, max = 5000)
    String message
) {}
