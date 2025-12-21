package com.team.project.service;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.mapper.BoardMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BoardServiceImpl implements BoardService {

    private final BoardMapper boardMapper;

    public BoardServiceImpl(BoardMapper boardMapper) {
        this.boardMapper = boardMapper;
    }

    @Override
    public List<Board> getBoards(Members member, String keyword, String sort, int limit, int offset) {

        // ★ 수정됨: ID가 "admin" 이면 전체 글 조회
        if ("admin".equals(member.getMemberId())) {
            return boardMapper.findAll(keyword, sort, limit, offset);
        }

        // 일반 유저는 내 글만 조회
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

        // ★ 수정됨: ID가 "admin" 이면 전체 글 개수
        if ("admin".equals(member.getMemberId())) {
            return boardMapper.countAll(keyword);
        }

        return boardMapper.countByMemberAndKeyword(
                member.getMemberId(),
                keyword
        );
    }

    @Override
    public Board getBoard(int id) {
        return boardMapper.findById(id);
    }

    @Override
    public void createBoard(Board board) {
        boardMapper.insert(board);
    }

    @Override
    public void updateBoard(Board board, String loginMemberId) {
        Board savedBoard = boardMapper.findById(board.getId());
        if (savedBoard == null) throw new IllegalArgumentException("게시물이 존재하지 않습니다.");

        // 본인 확인 (관리자 admin 계정은 수정도 맘대로 하게 해줄까요? 필요하면 조건 추가)
        if (!savedBoard.getMemberId().equals(loginMemberId)) {
            throw new SecurityException("수정 권한이 없습니다.");
        }
        boardMapper.update(board);
    }

    @Override
    public void deleteBoard(int id, String loginMemberId) {
        Board savedBoard = boardMapper.findById(id);
        if (savedBoard == null) throw new IllegalArgumentException("게시물이 존재하지 않습니다.");

        // ★ 관리자(admin)는 남의 글도 삭제 가능하게 허용!
        if (!"admin".equals(loginMemberId) && !savedBoard.getMemberId().equals(loginMemberId)) {
            throw new SecurityException("삭제 권한이 없습니다.");
        }
        boardMapper.delete(id);
    }
}