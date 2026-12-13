package com.offblink.mobilee2;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan({"com.offblink.mobilee2.content", "com.offblink.mobilee2.account"})
public class MobileE2Application {

    public static void main(String[] args) {
        SpringApplication.run(MobileE2Application.class, args);
    }
}
