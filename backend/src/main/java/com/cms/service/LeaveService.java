package com.cms.service;

import com.cms.entity.Leave;
import java.util.List;

public interface LeaveService {
    Leave applyLeave(Leave leave);
    Leave updateLeaveStatus(Long id, Leave leave);
    List<Leave> getAllLeaves();
}
