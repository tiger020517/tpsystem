package com.team.project.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import javax.servlet.http.HttpSession;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.service.BoardService;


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
    @GetMapping("/{id}")
    public Map<String, Object> getBoardDetail(@PathVariable int id) {
        Map<String, Object> response = new HashMap<>();

        try {
            // 기존 Service 재활용 (팀원 코드가 getBoard(id)를 이미 가지고 있음!)
            Board board = boardService.getBoard(id);

            if (board != null) {
                response.put("status", "success");
                response.put("data", board); // board.content 안에 JSON이 들어있음
            } else {
                response.put("status", "fail");
                response.put("message", "존재하지 않는 게시글입니다.");
            }
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
        }

        return response;
    }
}