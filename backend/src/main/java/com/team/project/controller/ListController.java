package com.team.project.controller;

import com.team.project.backend.Members;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import javax.servlet.http.HttpSession;

@Controller
public class ListController {

    @GetMapping("/list")
    public String list(HttpSession session) {

        // 로그인 정보 확인 (인터셉터 통과 후)
        Members loginMember =
                (Members) session.getAttribute("loginMember");

        // 혹시 세션 깨졌을 경우 대비 => !!!! index 페이지를 따로 안만들어서 로그인으로 가게 함
            // 혹시 index 페이지 따로 만들면 바꿔줘야 함
        if (loginMember == null) {
            return "redirect:/login";
        }

        return "list"; // /WEB-INF/views/list.jsp 으로 반환
    }

}
