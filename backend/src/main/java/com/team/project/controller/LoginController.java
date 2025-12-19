package com.team.project.controller;

import com.team.project.backend.Members;
import com.team.project.service.MembersService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import javax.servlet.http.HttpSession;

@Controller
public class LoginController {

    private final MembersService membersService;

    // Service 주입
    public LoginController(MembersService membersService) {
        this.membersService = membersService;
    }

    // 로그인 페이지 요청
    @GetMapping("/login")
    public String loginForm() {
        return "login"; // /WEB-INF/views/login.jsp 반환
    }

    // 로그인 처리
    @PostMapping("/login")
    public String login(@RequestParam String memberId,
                        @RequestParam String password,
                        HttpSession session,
                        Model model) {

        // Service를 통해 로그인 시도
        Members loginMember = membersService.login(memberId, password);

        // 로그인 실패 -> 로그인 페이지로 이동
        if (loginMember == null) {
            model.addAttribute("error", "아이디 또는 비밀번호가 틀렸습니다");
            return "login";
        }

        // 로그인 성공 -> 세션 저장
        session.setAttribute("loginMember", loginMember);

        // 로그인 성공 -> 리스트 페이지로 이동
        return "redirect:/list";
    }

    // 로그아웃
    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/login";
    }
}
