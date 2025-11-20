package net.nullpointer.tasktracker.controller;

import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/profile")
public class ProfileController {
    @GetMapping
    public Map<String, Object> me(@AuthenticationPrincipal TrackerUserPrincipal principal) {
        return principal.getAttributes();
    }

    @GetMapping("/avatar")
    public String avatar(@AuthenticationPrincipal TrackerUserPrincipal principal) {
        return principal.getAvatarUrl();
    }
}
