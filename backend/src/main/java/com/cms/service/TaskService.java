package com.cms.service;

import com.cms.entity.Task;
import java.util.List;

public interface TaskService {
    Task addTask(Task task);
    Task updateTask(Long id, Task task);
    void deleteTask(Long id);
    List<Task> getAllTasks();
}
