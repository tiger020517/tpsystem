package com.team.project.service;

import com.team.project.backend.Members;
import com.team.project.mapper.MembersMapper;
import org.springframework.stereotype.Service;

// UserService 인터페이스를 구현한 클래스
@Service
public class MembersServiceImpl implements MembersService {

    // MyBatis Mapper 주입
    private final MembersMapper membersMapper;

    // 생성자 주입 방식
    public MembersServiceImpl(MembersMapper userMapper) {
        this.membersMapper = userMapper;
    }

    // 로그인 처리 로직
    @Override
    public Members login(String memberId, String password) {
        return membersMapper.login(memberId, password);
    }

    @Override
    public Members findById(String memberId) {
        return membersMapper.findById(memberId);
    }

    @Override
    public boolean checkPassword(String memberId, String password) {
        // DB에서 비밀번호 가져오기
        String dbPassword = membersMapper.getPasswordByMemberId(memberId);

        // 비었으면 넘어가고 
        if (dbPassword == null) {
            return false;
        }

        // 공백 제거 후 비교
        return dbPassword.trim().equals(password.trim());
    }

    // 비밀번호 변경 로직
    @Override
    public void updatePassword(String memberId, String newPassword) {
        membersMapper.updatePassword(memberId, newPassword);
    }

    // 회원 탈퇴
    @Override
    public void deleteMember(String memberId) {
        membersMapper.deleteMember(memberId);
    }

    // 프로필 업데이트
    // 이미지 변경(업로드)
    @Override
    public void updateProfileImage(String memberId, String profileImage) {
        membersMapper.updateProfileImage(memberId, profileImage);
    }

    // 아이디 중복 확인
    @Override
    public boolean existsById(String memberId) {
        return membersMapper.countById(memberId) > 0;
    }

    // 새로운 계정 추가
    @Override
    public void signup(Members member) {
        membersMapper.insert(member);
    }
}
