package com.team.project.service;

import com.team.project.backend.Board;
import com.team.project.backend.Members;

import java.util.List;

// 게시판 관련 인터페이스
public interface BoardService {


    List<Board> getBoards(Members member, String keyword, String sort, int limit, int offset);

    int countBoards(Members member, String keyword);

    // 게시물 단건 조회 (수정 페이지)
    Board getBoard(int id);

    // 게시물 생성
    void createBoard(Board board);

    // 게시물 수정 (권한 체크)
    void updateBoard(Board board, String loginMemberId);

    // 게시물 삭제 (권한 체크)
    void deleteBoard(int id, String loginMemberId);

}
