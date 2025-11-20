package net.nullpointer.tasktracker.repository;

import net.nullpointer.tasktracker.dto.TaskCountResponse;
import net.nullpointer.tasktracker.entity.TaskEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface TaskRepository extends JpaRepository<TaskEntity, Long>, JpaSpecificationExecutor<TaskEntity> {
    Page<TaskEntity> findAllByAssigneeGithubIdAndParentIsNull(String id, Pageable pageable);

    @Query("""
                select new net.nullpointer.tasktracker.dto.TaskCountResponse(
                    count(t),
                    coalesce(sum(case when t.status = 'DONE' then 1 else 0 end), 0)
                )
                from TaskEntity t where t.assignee.id = :userId and t.parent is not null
            """)
    TaskCountResponse getTaskCount(long userId);

    @Modifying
    @Query("update TaskEntity t set t.status = 'EXPIRED' where t.expireAt < :today and t.status != 'DONE'")
    void markExpired(@Param("today") LocalDate today);
}
