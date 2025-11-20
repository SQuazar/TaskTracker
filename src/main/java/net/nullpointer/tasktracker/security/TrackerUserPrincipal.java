package net.nullpointer.tasktracker.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.List;
import java.util.Map;

@Getter
public class TrackerUserPrincipal implements UserDetails, OAuth2User {
    private final Long id;
    private final String githubId;
    private final String username;
    private final String email;
    private final String avatarUrl;

    public TrackerUserPrincipal(Long id, String githubId, String username, String email, String avatarUrl) {
        this.id = id;
        this.githubId = githubId;
        this.username = username;
        this.email = email;
        this.avatarUrl = avatarUrl;
    }

    @Override
    public String getName() {
        return username;
    }

    @Override
    public Map<String, Object> getAttributes() {
        return Map.of();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getPassword() {
        return null;
    }
}
