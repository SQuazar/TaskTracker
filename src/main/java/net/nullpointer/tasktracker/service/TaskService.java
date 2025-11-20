package net.nullpointer.tasktracker.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.dto.TaskCountResponse;
import net.nullpointer.tasktracker.dto.TaskResponse;
import net.nullpointer.tasktracker.entity.TaskEntity;
import net.nullpointer.tasktracker.entity.TaskStatus;
import net.nullpointer.tasktracker.entity.UserEntity;
import net.nullpointer.tasktracker.entity.specification.TaskSpecifications;
import net.nullpointer.tasktracker.exception.NotFoundException;
import net.nullpointer.tasktracker.repository.TaskRepository;
import net.nullpointer.tasktracker.repository.UserRepository;
import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import net.nullpointer.tasktracker.util.TaskMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor(onConstructor_ = {@Autowired})
public class TaskService {
    private final TaskRepository repository;
    private final UserRepository userRepository;
    private final TaskMapper mapper;
    private final ApplicationContext context;

    public Page<TaskResponse> getTasks(String githubId, Pageable pageable, String title, TaskStatus status) {
        return repository.findAll(
                        Specification.allOf(
                                TaskSpecifications.assignedTo(githubId),
                                TaskSpecifications.parentIsNull(),
                                TaskSpecifications.titleOrSubtaskTitleContains(title),
                                TaskSpecifications.withStatus(status)
                        ), pageable)
                .map(mapper::map);
    }

    public TaskCountResponse getTaskCount(TrackerUserPrincipal principal) {
        return repository.getTaskCount(principal.getId());
    }

    @Transactional
    public TaskResponse createTask(TrackerUserPrincipal principal, String title, LocalDate expireAt) {
        UserEntity assignee = userRepository.getReferenceById(principal.getId());

        TaskEntity entity = TaskEntity.builder()
                .title(title).expireAt(expireAt).assignee(assignee).build();

        return mapper.map(repository.save(entity));
    }

    @Transactional
    public TaskResponse createSubtask(TrackerUserPrincipal principal, long parentId, String title) throws NotFoundException {
        TaskEntity parent = repository.findById(parentId).orElseThrow(() ->
                new NotFoundException("TASK_NOT_FOUND"));

        if (!parent.getAssignee().getGithubId().equals(principal.getGithubId()))
            throw new AccessDeniedException("Access denied");

        TaskEntity sub = TaskEntity.builder().title(title).build();
        parent.addSubtask(sub);

        return mapper.map(repository.save(parent));
    }

    @Transactional
    public TaskResponse togglePin(TrackerUserPrincipal principal, long taskId) {
        TaskEntity task = repository.findById(taskId).orElseThrow(() ->
                new NotFoundException("TASK_NOT_FOUND"));

        if (!task.getAssignee().getId().equals(principal.getId()))
            throw new AccessDeniedException("Access denied");

        task.setPinned(!task.isPinned());
        return mapper.map(repository.save(task));
    }

    @Transactional
    public TaskResponse changeTaskStatus(TrackerUserPrincipal principal, long taskId, TaskStatus status) {
        TaskEntity entity = repository.findById(taskId).orElseThrow(() ->
                new NotFoundException("TASK_NOT_FOUND"));

        if (!entity.getAssignee().getGithubId().equals(principal.getGithubId()))
            throw new AccessDeniedException("Access denied");

        if (entity.isParent()) return mapper.map(entity);

        entity.setStatus(status);

        context.getBean(TaskService.class).updateParentStatus(entity);

        return mapper.map(repository.save(entity));
    }

    @Transactional
    public void updateParentStatus(TaskEntity subtask) {
        TaskEntity parent = subtask.getParent();
        if (parent.getSubtasks().stream().allMatch(st -> st.getStatus() == TaskStatus.DONE)) {
            parent.setStatus(TaskStatus.DONE);
        } else if (parent.isExpired()) {
            parent.setStatus(TaskStatus.EXPIRED);
        } else if (parent.getSubtasks().stream().anyMatch(st -> st.getStatus() == TaskStatus.IN_PROGRESS)) {
            parent.setStatus(TaskStatus.IN_PROGRESS);
        } else {
            parent.setStatus(TaskStatus.TODO);
        }
        repository.save(parent);
    }

    @Transactional
    public TaskResponse updateTask(TrackerUserPrincipal principal, long taskId, String title) {
        TaskEntity entity = repository.findById(taskId).orElseThrow(() ->
                new NotFoundException("TASK_NOT_FOUND"));

        if (!entity.getAssignee().getGithubId().equals(principal.getGithubId()))
            throw new AccessDeniedException("Access denied");

        entity.setTitle(title);
        return mapper.map(repository.save(entity));
    }

    @Transactional
    public void deleteTask(TrackerUserPrincipal principal, long taskId) {
        TaskEntity entity = repository.findById(taskId).orElse(null);
        if (entity == null) return;

        if (entity.getAssignee().getGithubId().equals(principal.getGithubId()))
            repository.deleteById(taskId);
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void markExpired() {
        repository.markExpired(LocalDate.now());
    }
}
