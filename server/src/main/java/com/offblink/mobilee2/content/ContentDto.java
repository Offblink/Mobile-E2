package com.offblink.mobilee2.content;

import java.util.Arrays;
import java.util.List;

/** 对前端保持与旧 mock JSON 完全一致的字段形状。 */
public record ContentDto(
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

    public static ContentDto from(Content content) {
        List<String> tags = content.getTags() == null || content.getTags().isBlank()
                ? List.of()
                : Arrays.stream(content.getTags().split(","))
                        .map(String::trim)
                        .filter(tag -> !tag.isEmpty())
                        .toList();
        return new ContentDto(
                content.getId(),
                content.getTitle(),
                content.getColorKey(),
                content.getRatio(),
                tags,
                content.getAuthorName(),
                content.getLikeCount(),
                content.getBaseScore(),
                content.getPublishedDaysAgo(),
                content.getBody()
        );
    }
}
