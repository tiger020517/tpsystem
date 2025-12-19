package com.team.project.controller;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.service.BoardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpSession;
import java.util.List;

// CRUD 전용 컨트롤러
@Controller
@RequestMapping("/posts")
public class BoardCrudController {

    private final BoardService boardService;

    public BoardCrudController(BoardService boardService) {
        this.boardService = boardService;
    }

    // 카드 목록
    @GetMapping
    public String postList(@RequestParam(required = false) String keyword, HttpSession session, Model model) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        List<Board> list =
                boardService.getMyBoards(loginMember.getMemberId(), keyword);

        model.addAttribute("list", list);

        return "posts/list";   // 새 JSP
    }

    // 생성 페이지 (모드 선택하고 나서)
    @GetMapping("/new")
    public String createForm(@RequestParam String mode,
                             Model model) {

        Board board = new Board();
        board.setMode(mode);

        model.addAttribute("board", board);
        return "posts/form";
    }

    // 생성 처리하는 부분
    @PostMapping
    public String create(@ModelAttribute Board board,
                         HttpSession session) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        board.setMemberId(loginMember.getMemberId());
        boardService.createBoard(board);

        return "redirect:/posts";
    }

    // 수정 페이지
    @GetMapping("/{id}")
    public String editForm(@PathVariable int id,
                           Model model) {

        Board board = boardService.getBoard(id);
        model.addAttribute("board", board);

        return "posts/form";
    }

    // 수정 처리하는 페이지
    @PostMapping("/{id}")
    public String update(@PathVariable int id,
                         @ModelAttribute Board board,
                         HttpSession session) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        board.setId(id);
        boardService.updateBoard(board, loginMember.getMemberId());

        return "redirect:/posts";
    }

    // 삭제 처리하는 페이지
    @PostMapping("/{id}/delete")
    public String delete(@PathVariable int id,
                         HttpSession session) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        boardService.deleteBoard(id, loginMember.getMemberId());

        return "redirect:/posts";
    }
}
