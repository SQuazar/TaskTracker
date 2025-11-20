package net.nullpointer.tasktracker.dto.request;

import jakarta.validation.constraints.NotNull;
import net.nullpointer.tasktracker.entity.TaskStatus;

public record ChangeTaskStatusRequest(
        @NotNull TaskStatus status
) {
}
