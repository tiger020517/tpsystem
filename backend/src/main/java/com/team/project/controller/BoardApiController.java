package com.team.project.controller;

import java.util.HashMap;
import java.util.Map;

import javax.servlet.http.HttpSession;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team.project.backend.Board;
import com.team.project.backend.Members;
import com.team.project.service.BoardService;

// ★ React(전문가 모드) 전용 API 컨트롤러
@RestController 
@RequestMapping("/api/board")
public class BoardApiController {

    private final BoardService boardService;

    public BoardApiController(BoardService boardService) {
        this.boardService = boardService;
    }

    // 전문가 모드 저장 (React에서 호출)
    @PostMapping("/save")
    public Map<String, Object> saveExpertMode(
            @RequestBody Board board, // React가 보낸 JSON을 Board 객체로 변환
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();

        // 1. 로그인 체크 (세션 공유 덕분에 가능!)
        Members loginMember = (Members) session.getAttribute("loginMember");
        if (loginMember == null) {
            response.put("status", "fail");
            response.put("message", "로그인이 필요합니다.");
            return response;
        }

        try {
            // 2. 작성자 정보 및 모드 설정
            board.setMemberId(loginMember.getMemberId());
            board.setMode("EXPERT"); // 전문가 모드 강제 지정
            
            // 3. 서비스 호출 (기존 팀원 코드 재사용)
            // 주의: board.getContent()에 React 에디터 내용이 들어있어야 함
            boardService.createBoard(board);

            response.put("status", "success");
            response.put("message", "성공적으로 저장되었습니다.");
            response.put("boardId", board.getId()); // 저장된 글 번호 리턴

        } catch (Exception e) {
            e.printStackTrace();
            response.put("status", "error");
            response.put("message", "저장 중 오류 발생: " + e.getMessage());
        }

        return response; // JSON 리턴
    }
}