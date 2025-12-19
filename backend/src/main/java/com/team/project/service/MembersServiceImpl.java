package com.team.project.service;

import com.team.project.backend.Members;
import com.team.project.mapper.MembersMapper;
import org.springframework.stereotype.Service;

// UserService 인터페이스를 구현한 클래스
@Service
public class MembersServiceImpl implements MembersService {

    // MyBatis Mapper 주입
    private final MembersMapper userMapper;

    // 생성자 주입 방식
    public MembersServiceImpl(MembersMapper userMapper) {
        this.userMapper = userMapper;
    }

    // 로그인 처리 로직
    @Override
    public Members login(String memberId, String password) {
        return userMapper.login(memberId, password);
    }
}
