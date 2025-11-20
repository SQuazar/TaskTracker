package net.nullpointer.tasktracker.entity.specification;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import net.nullpointer.tasktracker.entity.TaskEntity;
import net.nullpointer.tasktracker.entity.TaskStatus;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class TaskSpecifications {
    public static Specification<TaskEntity> titleOrSubtaskTitleContains(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) {
                return null;
            }

            if (query == null) return null;

            String pattern = "%" + title.toLowerCase() + "%";
            Join<TaskEntity, TaskEntity> subtaskJoin = root.join("subtasks", JoinType.LEFT);
            query.distinct(true);

            return cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(subtaskJoin.get("title")), pattern)
            );
        };
    }

    public static Specification<TaskEntity> assignedTo(String githubId) {
        return (root, query, cb) ->
                githubId == null || githubId.isBlank() ? null : cb.equal(root.get("assignee").get("githubId"), githubId);
    }

    public static Specification<TaskEntity> parentIsNull() {
        return (root, query, cb) -> cb.isNull(root.get("parent"));
    }

    public static Specification<TaskEntity> withStatus(TaskStatus status) {
        return (root, query, cb) -> {
            if (status == null) return null;
            return cb.equal(root.get("status"), status);
        };
    }
}
