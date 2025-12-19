package com.team.project.controller;

import com.team.project.backend.Members;
import com.team.project.service.MembersService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Random;

@Controller
@RequestMapping("/signup")
public class SignupController {

    private final MembersService membersService;

    public SignupController(MembersService membersService) {
        this.membersService = membersService;
    }

    // 회원가입 페이지
    @GetMapping
    public String signupForm() {
        return "signup";
    }

    // 회원가입 처리
    @PostMapping
    public String signup(@RequestParam String memberId,
                         @RequestParam String password,
                         @RequestParam String confirmPassword,
                         @RequestParam String name,
                         @RequestParam String email,
                         Model model) {

        // 비밀번호 확인
        if (!password.equals(confirmPassword)) {
            model.addAttribute("error", "비밀번호가 일치하지 않습니다.");
            return "signup";
        }

        // 아이디 중복 체크
        if (membersService.existsById(memberId)) {
            model.addAttribute("error", "이미 사용 중인 아이디입니다.");
            return "signup";
        }

        // 기본 프로필 랜덤 지정
        int rand = new Random().nextInt(3) + 1;
        String profileImage = "default-profile" + rand + ".jpg";

        Members member = new Members();
        member.setMemberId(memberId);
        member.setPassword(password);
        member.setName(name);
        member.setEmail(email);
        member.setRole("USER");
        member.setProfileImage(profileImage);

        membersService.signup(member);

        return "redirect:/login";
    }
}
