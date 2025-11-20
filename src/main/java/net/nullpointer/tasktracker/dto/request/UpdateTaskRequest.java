package net.nullpointer.tasktracker.dto.request;

import jakarta.validation.constraints.NotBlank;

public record UpdateTaskRequest(@NotBlank String title) {
}
