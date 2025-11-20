package net.nullpointer.tasktracker.util;

import net.nullpointer.tasktracker.dto.SubtaskResponse;
import net.nullpointer.tasktracker.dto.TaskResponse;
import net.nullpointer.tasktracker.entity.TaskEntity;
import org.springframework.stereotype.Component;

import java.util.Comparator;

@Component
public class TaskMapper implements DtoMapper<TaskEntity, TaskResponse> {
    @Override
    public TaskResponse map(TaskEntity src) {
        return TaskResponse.builder()
                .id(src.getId())
                .title(src.getTitle())
                .status(src.getStatus())
                .createdAt(src.getCreatedAt())
                .expireAt(src.getExpireAt())
                .subtasks(src.getSubtasks().stream().map(this::mapSubtask)
                        .sorted(Comparator.comparingInt((SubtaskResponse s) -> switch (s.status()) {
                            case IN_PROGRESS -> 0;
                            case TODO -> 1;
                            case DONE -> 2;
                            case EXPIRED -> 3;
                        }).thenComparing(SubtaskResponse::createdAt))
                        .toList())
                .pinned(src.isPinned())
                .build();
    }

    private SubtaskResponse mapSubtask(TaskEntity src) {
        return SubtaskResponse.builder()
                .id(src.getId())
                .title(src.getTitle())
                .createdAt(src.getCreatedAt())
                .status(src.getStatus())
                .build();
    }
}
