package net.nullpointer.tasktracker.security.github;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.security.JwtService;
import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class GitHubOAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
    private final JwtService jwtService;

    @Value("${github.success.url:http://localhost:3000/login/success}")
    private String githubSuccessUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException, ServletException {
        TrackerUserPrincipal principal = (TrackerUserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);
        response.addHeader(HttpHeaders.SET_COOKIE,
                ResponseCookie.from("refresh_token", jwtService.generateRefreshToken(principal))
                        .httpOnly(true)
                        .secure(true)
                        .maxAge(60 * 60 * 24 * 7)
                        .path("/")
                        .sameSite("None")
                        .build().toString());
        getRedirectStrategy().sendRedirect(request, response, githubSuccessUrl + "?token=" + token);
    }
}
