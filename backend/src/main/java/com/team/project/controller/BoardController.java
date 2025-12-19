package com.team.project.controller;

import com.team.project.backend.Members;
import com.team.project.service.BoardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import javax.servlet.http.HttpSession;


// 게시판 목록 조회 컨트롤러 (검색 중심 게시판)

@Controller
public class BoardController {

    // 게시판 비즈니스 로직 담당 서비스
    private final BoardService boardService;

    // 생성자 주입 방식
    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    // 게시글 목록 페이지 - 검색어 있으면 제목 검색
    @GetMapping("/list")
    public String list(@RequestParam(required = false) String keyword,
                       HttpSession session,
                       Model model) {

        // 로그인한 사용자 정보 (Interceptor 통과 후 가져오는 거)
        Members loginMember =
                (Members) session.getAttribute("loginMember");

        // 로그인한 사용자의 글 목록 보기
        model.addAttribute(
                "list",
                boardService.findByMemberAndKeyword(
                        loginMember.getMemberId(), keyword)
        );

        // 검색어 유지용
        model.addAttribute("keyword", keyword);

        return "list";
    }
}