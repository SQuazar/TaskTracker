package net.nullpointer.tasktracker.dto;

import lombok.Builder;
import net.nullpointer.tasktracker.entity.TaskStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Builder
public record TaskResponse(long id, String title, TaskStatus status, Instant createdAt, LocalDate expireAt,
                           List<SubtaskResponse> subtasks, boolean pinned) {
}
