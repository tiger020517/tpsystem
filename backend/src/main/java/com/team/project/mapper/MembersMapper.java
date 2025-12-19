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
}