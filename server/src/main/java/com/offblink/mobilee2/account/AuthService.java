package com.offblink.mobilee2.account;

import java.time.Instant;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final AppUserRepository repository;

    public AuthService(AppUserRepository repository) {
        this.repository = repository;
    }

    /**
     * 昵称即账号：首次登录创建记录，之后复用同一条记录并刷新 token。
     * 本项目没有密码体系，登录态仍由前端保存；账号本身在 MySQL。
     */
    @Transactional
    public LoginResponse login(String nickname) {
        String name = nickname == null ? "" : nickname.trim();
        if (name.isEmpty() || name.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "昵称长度需为 1~12 个字符");
        }

        AppUser user = repository.findByNickname(name).orElseGet(() -> {
            AppUser created = new AppUser();
            created.setNickname(name);
            created.setCreatedAt(Instant.now());
            return created;
        });

        user.setToken(UUID.randomUUID().toString());
        user.setLastLoginAt(Instant.now());
        repository.save(user);

        return new LoginResponse(user.getId(), user.getNickname(), user.getToken());
    }
}
