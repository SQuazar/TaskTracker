package net.nullpointer.tasktracker.service;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.dto.AuthOkResponse;
import net.nullpointer.tasktracker.entity.UserEntity;
import net.nullpointer.tasktracker.repository.UserRepository;
import net.nullpointer.tasktracker.security.JwtService;
import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public AuthOkResponse refreshAuth(HttpServletResponse response, String refreshToken) throws IOException {
        if (refreshToken == null || !jwtService.validateToken(refreshToken))
            throw new AccessDeniedException("UNAUTHORIZED");

        UserEntity user = userRepository.save(userRepository.findById(jwtService.getUserId(refreshToken)).orElseThrow(() ->
                new AccessDeniedException("UNAUTHORIZED")));

        TrackerUserPrincipal principal = new TrackerUserPrincipal(
                user.getId(), user.getGithubId(), user.getUsername(), user.getEmail(), user.getAvatarUrl()
        );

        String token = jwtService.generateToken(principal);
        String refresh = jwtService.generateRefreshToken(principal);

        response.addHeader(HttpHeaders.SET_COOKIE,
                ResponseCookie.from("refresh_token", refresh)
                        .httpOnly(true)
                        .secure(true)
                        .maxAge(60 * 60 * 24 * 7)
                        .path("/")
                        .sameSite("None")
                        .build().toString());
        return new AuthOkResponse(token);
    }
}
