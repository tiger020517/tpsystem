package com.team.project.controller;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.service.BoardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import javax.servlet.http.HttpSession;
import java.util.List;


// 게시판 목록 조회 컨트롤러 (검색 중심 게시판)

@Controller
public class BoardController {

    private final BoardService boardService;

    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    @GetMapping("/posts")
    public String list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "latest") String sort,
            @RequestParam(defaultValue = "1") int page,
            HttpSession session,
            Model model) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        int limit = 6;
        int offset = (page - 1) * limit;

        List<Board> boards = boardService.getBoards(
                loginMember,
                keyword,
                sort,
                limit,
                offset
        );

        // 전체 개수
        int totalCount = boardService.countBoards(loginMember, keyword);
        int totalPages = (int) Math.ceil((double) totalCount / limit); // 전체 페이지 수

        model.addAttribute("sort", sort);
        model.addAttribute("list", boards);
        model.addAttribute("keyword", keyword);
        model.addAttribute("currentPage", page);
        model.addAttribute("totalPages", totalPages);

        return "posts/list";
    }
}