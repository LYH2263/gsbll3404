package com.duty.controller;

import com.duty.common.Result;
import jakarta.servlet.http.HttpSession;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@RestController
@RequestMapping("/api/captcha")
public class CaptchaController {

    private static final Map<String, CaptchaInfo> captchaStore = new ConcurrentHashMap<>();

    @GetMapping("/generate")
    public Result<Map<String, Object>> generateCaptcha() {
        String captchaId = UUID.randomUUID().toString();
        String code = generateRandomCode(4);
        captchaStore.put(captchaId, new CaptchaInfo(code, System.currentTimeMillis()));

        try {
            String imageBase64 = generateCaptchaImage(code);
            Map<String, Object> data = new HashMap<>();
            data.put("captchaId", captchaId);
            data.put("image", "data:image/png;base64," + imageBase64);
            cleanExpiredCaptchas();
            return Result.success(data);
        } catch (Exception e) {
            log.error("生成验证码失败", e);
            return Result.error("验证码生成失败");
        }
    }

    @PostMapping("/verify")
    public Result<Boolean> verifyCaptcha(@RequestBody Map<String, String> request) {
        String captchaId = request.get("captchaId");
        String code = request.get("code");

        if (captchaId == null || code == null) {
            return Result.error(400, "验证码参数不完整");
        }

        CaptchaInfo info = captchaStore.remove(captchaId);
        if (info == null) {
            return Result.error(400, "验证码已过期，请刷新");
        }

        if (System.currentTimeMillis() - info.timestamp > 300000) {
            return Result.error(400, "验证码已过期，请刷新");
        }

        if (!info.code.equalsIgnoreCase(code)) {
            return Result.error(400, "验证码错误");
        }

        return Result.success(true);
    }

    private String generateRandomCode(int length) {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
        Random random = new Random();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String generateCaptchaImage(String code) throws Exception {
        int width = 120, height = 40;
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        Random random = new Random();

        g.setColor(new Color(245, 245, 245));
        g.fillRect(0, 0, width, height);

        for (int i = 0; i < 6; i++) {
            g.setColor(new Color(random.nextInt(200), random.nextInt(200), random.nextInt(200)));
            g.drawLine(random.nextInt(width), random.nextInt(height), random.nextInt(width), random.nextInt(height));
        }

        for (int i = 0; i < 30; i++) {
            g.setColor(new Color(random.nextInt(200), random.nextInt(200), random.nextInt(200)));
            g.fillOval(random.nextInt(width), random.nextInt(height), 2, 2);
        }

        g.setFont(new Font("Arial", Font.BOLD, 28));
        for (int i = 0; i < code.length(); i++) {
            g.setColor(new Color(random.nextInt(100), random.nextInt(100), random.nextInt(100)));
            double angle = (random.nextDouble() - 0.5) * 0.5;
            g.rotate(angle, 25 + i * 25, 28);
            g.drawString(String.valueOf(code.charAt(i)), 10 + i * 25, 30);
            g.rotate(-angle, 25 + i * 25, 28);
        }

        g.dispose();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos);
        return Base64.getEncoder().encodeToString(baos.toByteArray());
    }

    private void cleanExpiredCaptchas() {
        long now = System.currentTimeMillis();
        captchaStore.entrySet().removeIf(entry -> now - entry.getValue().timestamp > 300000);
    }

    private record CaptchaInfo(String code, long timestamp) {}
}
