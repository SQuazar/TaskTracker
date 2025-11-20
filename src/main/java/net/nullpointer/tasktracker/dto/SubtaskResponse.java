package net.nullpointer.tasktracker.dto;

import lombok.Builder;
import net.nullpointer.tasktracker.entity.TaskStatus;

import java.time.Instant;

@Builder
public record SubtaskResponse(long id, String title, TaskStatus status, Instant createdAt) {
}
