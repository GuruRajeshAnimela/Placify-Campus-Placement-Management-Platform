package com.placify.student.dto;

import java.util.Map;

public record StudentStatsDto(
    long totalStudents,
    long placedStudents,
    long unplacedStudents,
    long profileCompletedCount,
    Map<String, Long> departmentCounts
) {}
