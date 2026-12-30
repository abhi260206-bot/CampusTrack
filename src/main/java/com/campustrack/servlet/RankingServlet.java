package com.campustrack.servlet;

import com.campustrack.config.DBConnection;
import com.google.gson.Gson;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/rankings")
public class RankingServlet extends HttpServlet {
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");

        String sql = "SELECT "
            + "CASE WHEN s.show_name_in_ranking = TRUE AND s.display_name IS NOT NULL "
            + "THEN s.display_name ELSE CONCAT('CT-', s.student_id) END AS public_name, "
            + "ROUND(AVG(a.academic_score + a.attendance_score + a.participation_score + "
            + "a.active_roles_score + a.discipline_score + a.behaviour_score), 1) AS total_points "
            + "FROM students s "
            + "JOIN assessments a ON s.student_id = a.student_id "
            + "GROUP BY s.student_id, public_name "
            + "ORDER BY total_points DESC "
            + "LIMIT 10";

        List<Map<String, Object>> topPerformance = new ArrayList<>();

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            int rank = 1;
            while (rs.next()) {
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("rank", rank++);
                row.put("name", rs.getString("public_name"));
                row.put("score", rs.getDouble("total_points"));
                topPerformance.add(row);
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("performanceTop10", topPerformance);
            resp.getWriter().write(gson.toJson(payload));
        } catch (Exception e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\":\"Unable to load rankings\"}");
        }
    }
}
