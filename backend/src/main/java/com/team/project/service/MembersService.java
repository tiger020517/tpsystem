package com.team.project.service;

import com.team.project.backend.Members;

// 로그인 관련 비즈니스 로직 인터페이스
public interface MembersService {

    // 로그인 처리
        // 성공 => Members 객체 반환, 실패 => null 반환
    Members login(String memberId, String password);
}
