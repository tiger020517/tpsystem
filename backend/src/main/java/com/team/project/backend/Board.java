package com.team.project.backend;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

// Board DTO
public class Board {
    private int id; // 게시글 고유 번호
    private String title; // 제목
    private String memberId; // 작성자 id
    private String mode; // 초보자 모드, 숙련자 모드
    private String content;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getMemberId() {
        return memberId;
    }

    public void setMemberId(String memberId) {
        this.memberId = memberId;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // jsp용 변환 getter
    public Date getCreatedAtDate() {
        return createdAt == null ? null :
                Date.from(createdAt.atZone(ZoneId.systemDefault()).toInstant());
    }

    public Date getUpdatedAtDate() {
        return updatedAt == null ? null :
                Date.from(updatedAt.atZone(ZoneId.systemDefault()).toInstant());
    }
}
