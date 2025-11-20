package net.nullpointer.tasktracker.controller;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.dto.AuthOkResponse;
import net.nullpointer.tasktracker.service.AuthService;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/refresh")
    public AuthOkResponse refresh(HttpServletResponse response, @CookieValue("refresh_token") String refreshToken)
            throws IOException {
        return authService.refreshAuth(response, refreshToken);
    }
}
