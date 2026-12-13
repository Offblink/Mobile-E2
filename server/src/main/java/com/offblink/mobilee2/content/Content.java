package com.offblink.mobilee2.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "content")
public class Content {

    @Id
    private Integer id;

    @Column(nullable = false, length = 60)
    private String title;

    @Column(name = "color_key", nullable = false, length = 16)
    private String colorKey;

    @Column(nullable = false, length = 16)
    private String ratio;

    /** 主标签在前，逗号分隔，例如「家居,收纳」 */
    @Column(nullable = false, length = 120)
    private String tags;

    @Column(name = "author_name", nullable = false, length = 32)
    private String authorName;

    @Column(name = "like_count", nullable = false)
    private int likeCount;

    @Column(name = "base_score", nullable = false)
    private int baseScore;

    @Column(name = "published_days_ago", nullable = false)
    private int publishedDaysAgo;

    @Column(nullable = false, length = 2000)
    private String body;

    public Content() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getColorKey() {
        return colorKey;
    }

    public void setColorKey(String colorKey) {
        this.colorKey = colorKey;
    }

    public String getRatio() {
        return ratio;
    }

    public void setRatio(String ratio) {
        this.ratio = ratio;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public int getLikeCount() {
        return likeCount;
    }

    public void setLikeCount(int likeCount) {
        this.likeCount = likeCount;
    }

    public int getBaseScore() {
        return baseScore;
    }

    public void setBaseScore(int baseScore) {
        this.baseScore = baseScore;
    }

    public int getPublishedDaysAgo() {
        return publishedDaysAgo;
    }

    public void setPublishedDaysAgo(int publishedDaysAgo) {
        this.publishedDaysAgo = publishedDaysAgo;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }
}
