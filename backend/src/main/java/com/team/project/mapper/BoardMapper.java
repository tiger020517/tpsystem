package com.team.project.mapper;

import com.team.project.backend.Board;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface BoardMapper {

    List<Board> findByMemberAndKeyword(
            @Param("memberId") String memberId,
            @Param("keyword") String keyword,
            @Param("sort") String sort,
            @Param("limit") int limit,
            @Param("offset") int offset
    );

    // admin용 mapper
    int countByMemberAndKeyword(
            @Param("memberId") String memberId,
            @Param("keyword") String keyword
    );

    List<Board> findAll(
            @Param("keyword") String keyword,
            @Param("sort") String sort,
            @Param("limit") int limit,
            @Param("offset") int offset
    );

    int countAll(@Param("keyword") String keyword);

    // admin용 mapper 끝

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
