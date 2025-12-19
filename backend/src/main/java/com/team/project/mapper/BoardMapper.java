package com.team.project.mapper;

import com.team.project.backend.Board;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface BoardMapper {
    List<Board> findByMemberAndKeyword(
            @Param("memberId") String memberId,
            @Param("keyword") String keyword
    );

    // 전체 조회
    List<Board> findAllByMemberId(String memberId);

    List<Board> findByMemberIdAndTitle(
            @Param("memberId") String memberId,
            @Param("keyword") String keyword
    );

    // 게시물 조회 (수정용)
    Board findById(int id);

    // 게시물 생성
    void insert(Board board);

    // 게시물 수정
    void update(Board board);

    // 게시물 삭제
    void delete(int id);
}
