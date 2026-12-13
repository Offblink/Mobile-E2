package com.offblink.mobilee2.content;

import java.util.List;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContentService {

    private final ContentMapper contentMapper;

    public ContentService(ContentMapper contentMapper) {
        this.contentMapper = contentMapper;
    }

    /** 全量内容，按 id 升序；首页 / 详情 / 雷达图共用。 */
    @Transactional(readOnly = true)
    public List<ContentDto> list() {
        return contentMapper.selectList(new LambdaQueryWrapper<Content>()
                        .orderByAsc(Content::getId))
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
        LambdaQueryWrapper<Content> wrapper = new LambdaQueryWrapper<>();
        wrapper.and(w -> w.like(Content::getTitle, query)
                        .or().like(Content::getBody, query)
                        .or().like(Content::getTags, query))
                .orderByAsc(Content::getId);
        return contentMapper.selectList(wrapper)
                .stream()
                .map(ContentDto::from)
                .toList();
    }
}
