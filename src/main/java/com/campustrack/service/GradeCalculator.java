package com.campustrack.service;

import java.util.List;

public class GradeCalculator {

    public record SubjectResult(double credits, double gradePoint) {}
    public record SemesterResult(double sgpi, double totalCredits) {}

    /**
     * SGPI = Sum(Subject Credits * Subject Grade Points) / Total Semester Credits
     */
    public static double calculateSGPI(List<SubjectResult> subjects) {
        double totalCredits = 0;
        double weightedSum = 0;
        for (SubjectResult s : subjects) {
            totalCredits += s.credits();
            weightedSum += s.credits() * s.gradePoint();
        }
        return totalCredits == 0 ? 0.0 : Math.round((weightedSum / totalCredits) * 100.0) / 100.0;
    }

    /**
     * CGPI = Sum(Semester SGPI * Semester Credits) / Total Credits Across Semesters
     */
    public static double calculateCGPI(List<SemesterResult> semesters) {
        double totalCredits = 0;
        double weightedSum = 0;
        for (SemesterResult sem : semesters) {
            totalCredits += sem.totalCredits();
            weightedSum += sem.sgpi() * sem.totalCredits();
        }
        return totalCredits == 0 ? 0.0 : Math.round((weightedSum / totalCredits) * 100.0) / 100.0;
    }

    /**
     * Server-side cap validation for the proposed 100-point assessment model.
     */
    public static double calculateAssessmentTotal(
            double academic, double attendance, double participation,
            double activeRoles, double discipline, double behaviour) {
        double a = clamp(academic, 0, 35);
        double at = clamp(attendance, 0, 20);
        double p = clamp(participation, 0, 15);
        double ar = clamp(activeRoles, 0, 10);
        double d = clamp(discipline, 0, 10);
        double b = clamp(behaviour, 0, 10);
        return Math.round((a + at + p + ar + d + b) * 10.0) / 10.0;
    }

    /**
     * Calculates attendance % safely (days attended cannot exceed days opened).
     */
    public static double calculateAttendancePercent(int daysOpen, int daysAttended) {
        if (daysOpen <= 0) return 0.0;
        int safeAttended = Math.max(0, Math.min(daysAttended, daysOpen));
        return Math.round(((safeAttended * 100.0) / daysOpen) * 10.0) / 10.0;
    }

    private static double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(value, max));
    }
}
