package com.team.project.controller;

import com.team.project.backend.Members;
import com.team.project.service.MembersService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import javax.servlet.http.HttpSession;
import java.io.File;

// header에서 profile 연결하는 부분
@Controller
@RequestMapping("/profile")
public class ProfileController {

    private final MembersService membersService;

    public ProfileController(MembersService membersService) {
        this.membersService = membersService;
    }

    // 프로필 메인 페이지
    @GetMapping
    public String profile(HttpSession session, Model model) {

        // 로그인한 사용자 정보
        Members loginMember =
                (Members) session.getAttribute("loginMember");

        // 세션 만료 대비 (인터셉터가 막아줌, 추가적인 안전장치)
        if (loginMember == null) {
            return "redirect:/login";
        }

        // JSP에서 사용하도록 전달
        model.addAttribute("member", loginMember);

        // /WEB-INF/views/profile.jsp
        return "profile";
    }

    // 비밀번호 변경 페이지
    @GetMapping("/password")
    public String passwordForm() {
        return "password";
    }

    // 비밀번호 변경 처리
    @PostMapping("/password")
    public String changePassword(@RequestParam String currentPassword,
                                 @RequestParam String newPassword,
                                 @RequestParam String confirmPassword,
                                 HttpSession session,
                                 Model model, RedirectAttributes redirectAttributes) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        // admin 계정인 경우 비밀번호 변경 못하게
        if ("ADMIN".equals(loginMember.getRole())) {
            model.addAttribute("error", "관리자 계정은 비밀번호를 변경할 수 없습니다.");
            return "password";
        }

        // 새 비밀번호 확인
        if (!newPassword.equals(confirmPassword)) {
            model.addAttribute("error", "새 비밀번호가 일치하지 않습니다.");
            return "password";
        }

        // 현재 비밀번호 검증
        boolean valid =
                membersService.checkPassword(
                        loginMember.getMemberId(),
                        currentPassword
                );

        if (!valid) {
            model.addAttribute("error", "현재 비밀번호가 올바르지 않습니다.");
            return "password";
        }

        // 비밀번호 변경
        membersService.updatePassword(
                loginMember.getMemberId(),
                newPassword
        );

        // 변경 후 자동 로그아웃
        session.invalidate();

        // 비밀번호를 변경했다는 메세지 담기 -> 로그인 페이지에서 보이게 함
        redirectAttributes.addFlashAttribute(
                "message",
                "비밀번호가 변경되었습니다. 다시 로그인해주세요."
        );

        // 로그인 페이지로 이동
        return "redirect:/login";
    }

    // ===== 회원 탈퇴 페이지 =====
    @GetMapping("/delete")
    public String deleteForm() {
        return "delete";
    }

    // 회원 탈퇴 처리
    @PostMapping("/delete")
    public String deleteMember(@RequestParam String password,
                               HttpSession session,
                               Model model, RedirectAttributes redirectAttributes) {

        Members loginMember =
                (Members) session.getAttribute("loginMember");

        // admin 계정인 경우 탈퇴 못하게
        if ("ADMIN".equals(loginMember.getRole())) {
            model.addAttribute("error", "관리자 계정은 탈퇴할 수 없습니다.");
            return "delete";
        }

        // 비밀번호 확인
        boolean valid =
                membersService.checkPassword(
                        loginMember.getMemberId(),
                        password
                );

        if (!valid) {
            model.addAttribute("error", "비밀번호가 올바르지 않습니다.");
            return "delete";
        }

        // 2. 프로필 이미지 파일 삭제 (있는 경우에만)
        if (loginMember.getProfileImage() != null) {

            String uploadPath =
                    session.getServletContext().getRealPath("/images/profile/");

            File file = new File(uploadPath, loginMember.getProfileImage());
            if (file.exists()) {
                file.delete();
            }
        }

        // DB에서 회원 삭제
        membersService.deleteMember(loginMember.getMemberId());

        // 세션 종료
        session.invalidate();

        // 탈퇴 완료 메세지 담기
        redirectAttributes.addFlashAttribute(
                "message",
                "회원 탈퇴가 완료되었습니다."
        );

        // 로그인 페이지로 이동
        return "redirect:/login";
    }

    // 프로필 이미지 업로드
    @PostMapping("/image")
    public String uploadProfileImage(@RequestParam("profileImage") MultipartFile file, HttpSession session) throws Exception {

        Members loginMember = (Members) session.getAttribute("loginMember");

        // 파일이 없는 경우 돌아가고
        if (file.isEmpty()) {
            return "redirect:/profile";
        }

        // 파일명 생성 (중복 방지)
        String originalName = file.getOriginalFilename();
        String ext = originalName.substring(originalName.lastIndexOf("."));

        // jpg, png 만 쓸 수 있게
        if (!ext.equals(".jpg") && !ext.equals(".png")) {
            return "redirect:/profile";
        }


        String fileName = loginMember.getMemberId() + "_" + System.currentTimeMillis() + ext;

        // 저장 경로
        String uploadPath =
                session.getServletContext().getRealPath("/images/profile/");

        File dir = new File(uploadPath);
        if (!dir.exists()) dir.mkdirs();



        File saveFile = new File(uploadPath, fileName);
        file.transferTo(saveFile);

        // DB 업데이트
        membersService.updateProfileImage(
                loginMember.getMemberId(),
                fileName
        );

        // 세션 정보도 갱신
        loginMember.setProfileImage(fileName);

        return "redirect:/profile";
    }

}