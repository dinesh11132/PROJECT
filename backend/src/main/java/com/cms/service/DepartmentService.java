package com.cms.service;

import com.cms.entity.Department;
import java.util.List;

public interface DepartmentService {
    Department addDepartment(Department department);
    Department updateDepartment(Long id, Department department);
    void deleteDepartment(Long id);
    List<Department> getAllDepartments();
}
