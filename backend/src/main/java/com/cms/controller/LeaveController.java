package com.cms.controller;

import com.cms.entity.Leave;
import com.cms.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    @Autowired
    private LeaveService leaveService;

    @GetMapping
    public List<Leave> getAllLeaves() {
        return leaveService.getAllLeaves();
    }

    @PostMapping
    public Leave applyLeave(@RequestBody Leave leave) {
        return leaveService.applyLeave(leave);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Leave> updateLeaveStatus(@PathVariable Long id, @RequestBody Leave leaveDetails) {
        Leave updatedLeave = leaveService.updateLeaveStatus(id, leaveDetails);
        return ResponseEntity.ok(updatedLeave);
    }
}
