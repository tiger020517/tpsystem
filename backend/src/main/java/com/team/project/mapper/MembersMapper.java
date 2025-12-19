package com.team.project.mapper;

import com.team.project.backend.Members;
import org.apache.ibatis.annotations.Param;

// MyBatis가 구현체를 만들어주는 인터페이스
public interface MembersMapper {

    // 로그인용 메서드
    // memberId, password를 입력받음
        // 일치하면 Members 객체 반환, 없으면 null 반환
    Members login(@Param("memberId") String memberId,
               @Param("password") String password);

    Members findById(String memberId);

    // 현재 비밀번호 확인
    int checkPassword(@Param("memberId") String memberId,
                      @Param("password") String password);

    // 비밀번호만 가져오는 메서드
    String getPasswordByMemberId(@Param("memberId") String memberId);

    // 비밀번호 변경
    void updatePassword(@Param("memberId") String memberId,
                        @Param("password") String password);

    // 회원 삭제
    void deleteMember(@Param("memberId") String memberId);

    // 프로필 사진 변경
    void updateProfileImage(@Param("memberId") String memberId,
                            @Param("profileImage") String profileImage);

    int countById(String memberId);
    void insert(Members member);

}