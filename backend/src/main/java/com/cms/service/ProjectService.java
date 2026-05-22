package com.cms.service;

import com.cms.entity.Project;
import java.util.List;

public interface ProjectService {
    Project addProject(Project project);
    Project updateProject(Long id, Project project);
    void deleteProject(Long id);
    List<Project> getAllProjects();
}
