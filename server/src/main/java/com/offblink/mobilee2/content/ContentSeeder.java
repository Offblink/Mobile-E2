package com.offblink.mobilee2.content;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 首次启动时把 seed/contents.json 写入 MySQL。
 * 表里已有数据则跳过，避免每次启动重复插入。
 */
@Component
public class ContentSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ContentSeeder.class);

    private final ContentMapper contentMapper;
    private final ObjectMapper objectMapper;

    public ContentSeeder(ContentMapper contentMapper, ObjectMapper objectMapper) {
        this.contentMapper = contentMapper;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        Long existing = contentMapper.selectCount(null);
        if (existing != null && existing > 0) {
            log.info("Content table already has {} rows, skip seeding.", existing);
            return;
        }

        ClassPathResource resource = new ClassPathResource("seed/contents.json");
        try (InputStream input = resource.getInputStream();
             InputStreamReader reader = new InputStreamReader(input, StandardCharsets.UTF_8)) {
            List<SeedContent> seeds = objectMapper.readValue(reader, new TypeReference<List<SeedContent>>() {
            });
            List<Content> rows = seeds.stream().map(SeedContent::toEntity).toList();
            rows.forEach(contentMapper::insert);
            log.info("Seeded {} contents into MySQL.", rows.size());
        }
    }

    record SeedContent(
            Integer id,
            String title,
            String colorKey,
            String ratio,
            List<String> tags,
            String authorName,
            int likeCount,
            int baseScore,
            int publishedDaysAgo,
            String body
    ) {

        Content toEntity() {
            Content content = new Content();
            content.setId(id);
            content.setTitle(title);
            content.setColorKey(colorKey);
            content.setRatio(ratio);
            content.setTags(tags == null ? "" : String.join(",", tags));
            content.setAuthorName(authorName);
            content.setLikeCount(likeCount);
            content.setBaseScore(baseScore);
            content.setPublishedDaysAgo(publishedDaysAgo);
            content.setBody(body);
            return content;
        }
    }
}
