package com.cms.service.impl;

import com.cms.entity.Leave;
import com.cms.exception.ResourceNotFoundException;
import com.cms.repository.LeaveRepository;
import com.cms.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeaveServiceImpl implements LeaveService {

    @Autowired
    private LeaveRepository leaveRepository;

    @Override
    public Leave applyLeave(Leave leave) {
        return leaveRepository.save(leave);
    }

    @Override
    public Leave updateLeaveStatus(Long id, Leave leaveDetails) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave not found with id: " + id));

        leave.setStatus(leaveDetails.getStatus());
        // Could also update reason, dates if admin wants, but usually status is main
        
        return leaveRepository.save(leave);
    }

    @Override
    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }
}
