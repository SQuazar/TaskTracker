package net.nullpointer.tasktracker.controller;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.dto.TaskCountResponse;
import net.nullpointer.tasktracker.dto.TaskResponse;
import net.nullpointer.tasktracker.dto.request.ChangeTaskStatusRequest;
import net.nullpointer.tasktracker.dto.request.CreateSubtaskRequest;
import net.nullpointer.tasktracker.dto.request.CreateTaskRequest;
import net.nullpointer.tasktracker.dto.request.UpdateTaskRequest;
import net.nullpointer.tasktracker.entity.TaskStatus;
import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import net.nullpointer.tasktracker.service.TaskService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/task")
@RequiredArgsConstructor
public class TaskController {
    private final TaskService taskService;

    @GetMapping
    public Page<TaskResponse> getTasks(@AuthenticationPrincipal TrackerUserPrincipal principal,
                                       @PageableDefault(direction = Sort.Direction.DESC, sort = {"createdAt", "pinned"}) Pageable pageable,
                                       @RequestParam(required = false) String title,
                                       @RequestParam(required = false) TaskStatus status) {
        return taskService.getTasks(principal.getGithubId(), pageable, title, status);
    }

    @GetMapping("/count")
    public TaskCountResponse getTaskCount(@AuthenticationPrincipal TrackerUserPrincipal principal) {
        return taskService.getTaskCount(principal);
    }

    @PostMapping
    public TaskResponse createTask(@AuthenticationPrincipal TrackerUserPrincipal principal,
                                   @RequestBody @Valid CreateTaskRequest request) {
        return taskService.createTask(principal, request.title(), request.expireAt());
    }

    @PostMapping("/{id}/sub")
    public TaskResponse createSubtask(@AuthenticationPrincipal TrackerUserPrincipal principal,
                                      @PathVariable Long id, @RequestBody @Valid CreateSubtaskRequest request) {
        return taskService.createSubtask(principal, id, request.title());
    }

    @PostMapping("/{id}/togglePin")
    public TaskResponse togglePin(@AuthenticationPrincipal TrackerUserPrincipal principal, @PathVariable Long id) {
        return taskService.togglePin(principal, id);
    }

    @PatchMapping("/{id}/status")
    public TaskResponse changeStatus(@AuthenticationPrincipal TrackerUserPrincipal principal,
                                     @PathVariable Long id,
                                     @RequestBody @Valid ChangeTaskStatusRequest request) {
        return taskService.changeTaskStatus(principal, id, request.status());
    }

    @PatchMapping("/{id}")
    public TaskResponse updateTask(@AuthenticationPrincipal TrackerUserPrincipal principal, @PathVariable Long id,
                                   @RequestBody @Valid UpdateTaskRequest request) {
        return taskService.updateTask(principal, id, request.title());
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@AuthenticationPrincipal TrackerUserPrincipal principal, @PathVariable Long id,
                           HttpServletResponse response) {
        taskService.deleteTask(principal, id);
        response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    }
}
