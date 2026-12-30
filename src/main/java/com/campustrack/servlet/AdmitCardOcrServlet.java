package com.campustrack.servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

@WebServlet("/api/teacher/ocr")
@MultipartConfig(maxFileSize = 10 * 1024 * 1024)
public class AdmitCardOcrServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");

        Part filePart = req.getPart("admitCard");
        if (filePart == null || filePart.getSize() == 0) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\":\"No admit card file uploaded\"}");
            return;
        }

        File tempFile = File.createTempFile("admit_", ".tmp");
        try {
            Files.copy(filePart.getInputStream(), tempFile.toPath(), StandardCopyOption.REPLACE_EXISTING);

            Tesseract tesseract = new Tesseract();
            String tessData = System.getenv("TESSDATA_PREFIX");
            if (tessData != null && !tessData.isBlank()) {
                tesseract.setDatapath(tessData);
            }

            String extractedText = tesseract.doOCR(tempFile);
            String safeJson = extractedText
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "");

            resp.getWriter().write("{\"status\":\"PENDING_REVIEW\",\"verified\":false,\"extractedText\":\"" + safeJson + "\"}");
        } catch (TesseractException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\":\"OCR extraction failed. Ensure Tesseract language data is installed.\"}");
        } finally {
            tempFile.delete();
        }
    }
}
