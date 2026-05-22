package com.cms.service;

import com.cms.entity.Attendance;
import java.util.List;

public interface AttendanceService {
    Attendance addAttendance(Attendance attendance);
    List<Attendance> getAllAttendance();
}
