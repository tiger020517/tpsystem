package com.team.project.backend;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter; // 날짜 포맷팅용
import java.util.Date;
import java.time.ZoneId;

// Jackson 어노테이션
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

public class Board {
    private int id;
    private String title;
    private String memberId;
    private String mode;
    private String content; // JSON 데이터 내용

    // DB에서 받아오는 날짜 원본
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Board() {}

    // --- 기본 Getter & Setter ---
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMemberId() { return memberId; }
    public void setMemberId(String memberId) { this.memberId = memberId; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    // ==========================================================
    // ★ [핵심 수정] 500 에러 박멸 구역
    // ==========================================================

    // 1. Jackson아, 이 원본 날짜 객체는 건드리지 마! (에러 원인 차단)
    @JsonIgnore
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    @JsonIgnore
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // 2. 대신 이걸 가져가! (미리 문자열로 예쁘게 포장함)
    // JSON에는 "createdAt": "2025-12-21 15:30:00" 형태로 나갑니다.
    @JsonProperty("createdAt")
    public String getCreatedAtString() {
        if (this.createdAt == null) return "";
        return this.createdAt.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
    }

    @JsonProperty("updatedAt")
    public String getUpdatedAtString() {
        if (this.updatedAt == null) return "";
        return this.updatedAt.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
    }

    // ==========================================================

    // JSP용 호환 메서드 (유지)
    public Date getCreatedAtDate() {
        return createdAt == null ? null : Date.from(createdAt.atZone(ZoneId.systemDefault()).toInstant());
    }
    public Date getUpdatedAtDate() {
        return updatedAt == null ? null : Date.from(updatedAt.atZone(ZoneId.systemDefault()).toInstant());
    }
}