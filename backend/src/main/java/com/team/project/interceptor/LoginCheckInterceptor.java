package com.team.project.interceptor;

import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

public class LoginCheckInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {

        // 존재하는 세션 들고오기
        // 세션 없으면 새로 만들지 않음
        HttpSession session = request.getSession(false);

        // 세션이 없거나 로그인 정보가 없으면 
        if (session == null || session.getAttribute("loginMember") == null) {

            // 로그인 페이지로 강제 이동
            response.sendRedirect(request.getContextPath() + "/login");
            return false; // 컨트롤러 실행 중단
        }

        // 로그인 되어 있으면 계속 진행
        return true;
    }
}