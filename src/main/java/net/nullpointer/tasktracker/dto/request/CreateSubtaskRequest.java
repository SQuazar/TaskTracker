package net.nullpointer.tasktracker.dto.request;

import jakarta.validation.constraints.NotNull;

public record CreateSubtaskRequest(
        @NotNull String title
) {
}
