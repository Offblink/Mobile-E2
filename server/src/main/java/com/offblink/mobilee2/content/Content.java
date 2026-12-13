package com.offblink.mobilee2.content;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("content")
public class Content {

    /** 内容 id 由 seed 预置，不交给数据库自增。 */
    @TableId(value = "id", type = IdType.INPUT)
    private Integer id;

    private String title;

    @TableField("color_key")
    private String colorKey;

    private String ratio;

    /** 主标签在前，逗号分隔，例如「家居,收纳」 */
    private String tags;

    @TableField("author_name")
    private String authorName;

    @TableField("like_count")
    private int likeCount;

    @TableField("base_score")
    private int baseScore;

    @TableField("published_days_ago")
    private int publishedDaysAgo;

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
