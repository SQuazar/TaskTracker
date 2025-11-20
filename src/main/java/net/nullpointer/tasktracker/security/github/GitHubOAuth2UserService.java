package net.nullpointer.tasktracker.security.github;

import lombok.RequiredArgsConstructor;
import net.nullpointer.tasktracker.entity.UserEntity;
import net.nullpointer.tasktracker.repository.UserRepository;
import net.nullpointer.tasktracker.security.TrackerUserPrincipal;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class GitHubOAuth2UserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {
    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        DefaultOAuth2UserService delegate = new DefaultOAuth2UserService();
        OAuth2User oAuth2User = delegate.loadUser(userRequest);

        Map<String, Object> attributes = oAuth2User.getAttributes();
        String githubId = String.valueOf(attributes.get("id"));
        String username = (String) attributes.get("login");
        String avatarUrl = (String) attributes.get("avatar_url");
        String email = (String) attributes.get("email");

        UserEntity entity = userRepository.findByGithubId(githubId)
                .orElseGet(() -> userRepository.save(
                        UserEntity.builder()
                                .githubId(githubId)
                                .username(username)
                                .avatarUrl(avatarUrl)
                                .email(email)
                                .build()
                ));
        entity.setUsername(username);
        entity.setAvatarUrl(avatarUrl);
        entity.setEmail(email);
        userRepository.save(entity);

        return new TrackerUserPrincipal(
                entity.getId(), githubId, username, email, avatarUrl
        );
    }
}
