package com.offblink.mobilee2.account;

import java.time.LocalDateTime;
import java.util.UUID;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final AppUserMapper appUserMapper;

    public AuthService(AppUserMapper appUserMapper) {
        this.appUserMapper = appUserMapper;
    }

    /**
     * 昵称即账号：首次登录创建记录，之后复用同一条记录并刷新 token。
     * 本项目没有密码体系，登录态由前端保存；账号本身在 MySQL。
     */
    @Transactional
    public LoginResponse login(String nickname) {
        String name = nickname == null ? "" : nickname.trim();
        if (name.isEmpty() || name.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "昵称长度需为 1~12 个字符");
        }

        AppUser user = appUserMapper.selectOne(new LambdaQueryWrapper<AppUser>()
                .eq(AppUser::getNickname, name));
        LocalDateTime now = LocalDateTime.now();
        String token = UUID.randomUUID().toString();

        if (user == null) {
            user = new AppUser();
            user.setNickname(name);
            user.setToken(token);
            user.setCreatedAt(now);
            user.setLastLoginAt(now);
            appUserMapper.insert(user);
        } else {
            user.setToken(token);
            user.setLastLoginAt(now);
            appUserMapper.updateById(user);
        }

        return new LoginResponse(user.getId(), user.getNickname(), user.getToken());
    }
}
