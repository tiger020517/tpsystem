package com.team.project.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import javax.servlet.http.HttpSession;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.service.BoardService;

@Controller
public class BoardController {

    private final BoardService boardService;

    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    // =================================================================
    // 1. JSP 목록 조회 (메인 화면)
    // =================================================================
    @GetMapping("/posts")
    public String list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "latest") String sort,
            @RequestParam(defaultValue = "1") int page,
            HttpSession session,
            Model model) {

        Members loginMember = (Members) session.getAttribute("loginMember");

        int limit = 6;
        int offset = (page - 1) * limit;

        List<Board> boards = boardService.getBoards(loginMember, keyword, sort, limit, offset);

        int totalCount = boardService.countBoards(loginMember, keyword);
        int totalPages = (int) Math.ceil((double) totalCount / limit);

        model.addAttribute("sort", sort);
        model.addAttribute("list", boards);
        model.addAttribute("keyword", keyword);
        model.addAttribute("currentPage", page);
        model.addAttribute("totalPages", totalPages);

        return "posts/list";
    }

    // =================================================================
    // 2. [React용] 게시글 상세 조회 (JSON 반환)
    // =================================================================
    @GetMapping("/api/board/{id}")
    @ResponseBody
    public Map<String, Object> getBoardDetail(@PathVariable int id) {
        Map<String, Object> response = new HashMap<>();
        try {
            // Service 호출
            Board board = boardService.getBoard(id);

            if (board != null) {
                response.put("status", "success");
                // Board.java에 @JsonFormat이 있어서 이제 안전하게 변환됩니다.
                response.put("data", board);
            } else {
                response.put("status", "fail");
                response.put("message", "존재하지 않는 게시글입니다.");
            }
        } catch (Exception e) {
            e.printStackTrace(); // 서버 로그 출력

            response.put("status", "error");
            // 에러 내용을 상세히 보내주어 디버깅을 돕습니다.
            response.put("message", "데이터 로딩 실패: " + e.toString());
        }
        return response;
    }

    // =================================================================
    // 3. [React용] 게시글 저장 및 수정 (JSON 처리)
    // =================================================================
    @PostMapping("/api/board/save")
    @ResponseBody
    public Map<String, Object> saveBoard(@RequestBody Board board, HttpSession session) {

        Map<String, Object> response = new HashMap<>();

        // (1) 로그인 체크
        Members loginMember = (Members) session.getAttribute("loginMember");
        if (loginMember == null) {
            response.put("status", "fail");
            response.put("message", "로그인이 필요합니다.");
            return response;
        }

        // (2) 작성자 ID 세팅
        board.setMemberId(loginMember.getMemberId());

        try {
            // (3) 신규 저장 vs 수정 (ID 유무로 판단)
            if (board.getId() == 0) {
                // 새 글 -> createBoard 호출
                boardService.createBoard(board);
                response.put("message", "새 글이 성공적으로 저장되었습니다.");
            } else {
                // 수정 -> updateBoard 호출
                boardService.updateBoard(board, loginMember.getMemberId());
                response.put("message", "글이 성공적으로 수정되었습니다.");
            }

            response.put("status", "success");

        } catch (SecurityException e) {
            response.put("status", "fail");
            response.put("message", "권한 오류: " + e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            response.put("status", "fail");
            response.put("message", "저장 중 오류 발생: " + e.getMessage());
        }

        return response;
    }
}