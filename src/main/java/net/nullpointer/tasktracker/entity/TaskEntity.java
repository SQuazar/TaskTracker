package net.nullpointer.tasktracker.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.ColumnDefault;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "tasks")
@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Builder
public class TaskEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    @Enumerated(EnumType.STRING)
    private TaskStatus status = TaskStatus.TODO;

    private Instant createdAt;
    private LocalDate expireAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserEntity assignee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private TaskEntity parent;

    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    @BatchSize(size = 50)
    private List<TaskEntity> subtasks = new ArrayList<>();

    @Builder.Default
    @ColumnDefault("false")
    private boolean pinned = false;

    public void setPinned(boolean pinned) {
        if (!isParent()) return;
        this.pinned = pinned;
    }

    public boolean addSubtask(TaskEntity subtask) {
        if (parent != null) return false;
        subtasks.add(subtask);
        subtask.setParent(this);
        return true;
    }

    public boolean isParent() {
        return parent == null;
    }

    public boolean isSubtask() {
        return parent != null;
    }

    public boolean isExpired() {
        if (isSubtask()) return false;
        return LocalDate.now().isAfter(expireAt);
    }

    @PrePersist
    void prePersist() {
        createdAt = Instant.now();
        status = TaskStatus.TODO;

        if (isSubtask()) {
            assignee = parent.getAssignee();
        }
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        TaskEntity that = (TaskEntity) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
