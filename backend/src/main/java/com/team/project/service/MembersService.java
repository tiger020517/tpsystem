package com.team.project.service;

import com.team.project.backend.Members;

// 로그인 관련 비즈니스 로직 인터페이스
public interface MembersService {

    // 로그인 처리
        // 성공 => Members 객체 반환, 실패 => null 반환
    Members login(String memberId, String password);

    // 현재 아이디 확인
    Members findById(String memberId);

    // 현재 비밀번호 확인
    boolean checkPassword(String memberId, String password);

    // 비밀번호 변경
    void updatePassword(String memberId, String newPassword);

    // 회원 탈퇴
    void deleteMember(String memberId);

    // 프로필 업데이트
    void updateProfileImage(String memberId, String profileImage);

    // 회원가입 관련
    boolean existsById(String memberId);
    void signup(Members member);
}
