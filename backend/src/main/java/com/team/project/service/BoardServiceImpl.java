package com.team.project.service;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.mapper.BoardMapper;
import org.springframework.stereotype.Service;

import java.util.List;

// 게시판 실제 구현 클래스
@Service
public class BoardServiceImpl implements BoardService {

    // MyBatis Mapper 주입
    private final BoardMapper boardMapper;

    // 생ㅇ성자 주입 방식
    public BoardServiceImpl(BoardMapper boardMapper) {
        this.boardMapper = boardMapper;
    }

    @Override
    public List<Board> getBoards(Members member, String keyword, String sort, int limit, int offset) {

        if ("ADMIN".equals(member.getRole())) {
            return boardMapper.findAll(keyword, sort, limit, offset);
        }

        return boardMapper.findByMemberAndKeyword(
                member.getMemberId(),
                keyword,
                sort,
                limit,
                offset
        );
    }

    @Override
    public int countBoards(Members member, String keyword) {

        if ("ADMIN".equals(member.getRole())) {
            return boardMapper.countAll(keyword);
        }

        return boardMapper.countByMemberAndKeyword(
                member.getMemberId(),
                keyword
        );
    }

    // 게시글 하나 들어가기 (수정)
    @Override
    public Board getBoard(int id) {
        return boardMapper.findById(id);
    }

    // 게시글 생성
        // title, memberId, mode 값이 담긴 Board 객체를 DB에 저장함
    @Override
    public void createBoard(Board board) {
        boardMapper.insert(board);
    }

    // 게시글 수정
    @Override
    public void updateBoard(Board board, String loginMemberId) {

        // 저장된 기존 게시글 조회
        Board savedBoard = boardMapper.findById(board.getId());

        // 게시글이 존재하지 않는 경우
        if (savedBoard == null) {
            throw new IllegalArgumentException("게시물이 존재하지 않습니다.");
        }

        // 작성자가 아닌 경우 수정 불가능하게 (임시 방패)
        if (!savedBoard.getMemberId().equals(loginMemberId)) {
            throw new SecurityException("수정 권한이 없습니다.");
        }

        // 수정 실행
        boardMapper.update(board);
    }

    // 게시글 삭제
    @Override
    public void deleteBoard(int id, String loginMemberId) {

        // DB에 저장된 기존에 있던 게시글 조회
        Board savedBoard = boardMapper.findById(id);

        // 없는 경우
        if (savedBoard == null) {
            throw new IllegalArgumentException("게시물이 존재하지 않습니다.");
        }

        // 다른 사람의 글인 경우
        if (!savedBoard.getMemberId().equals(loginMemberId)) {
            throw new SecurityException("삭제 권한이 없습니다.");
        }

        // 삭제 진행
        boardMapper.delete(id);
    }

}
