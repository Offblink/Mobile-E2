package com.offblink.mobilee2.content;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContentService {

    private final ContentRepository repository;

    public ContentService(ContentRepository repository) {
        this.repository = repository;
    }

    /** 全量内容，按 id 升序；首页 / 详情 / 雷达图共用。 */
    @Transactional(readOnly = true)
    public List<ContentDto> list() {
        return repository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                .stream()
                .map(ContentDto::from)
                .toList();
    }

    /** 标题 / 正文 / 标签包含匹配；空关键词返回空列表。 */
    @Transactional(readOnly = true)
    public List<ContentDto> search(String keyword) {
        String query = keyword == null ? "" : keyword.trim();
        if (query.isEmpty()) {
            return List.of();
        }
        return repository.search(query)
                .stream()
                .map(ContentDto::from)
                .toList();
    }
}
