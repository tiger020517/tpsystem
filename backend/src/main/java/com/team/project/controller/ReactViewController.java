package com.team.project.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ReactViewController {

	// 1. 리액트 앱 진입점 (JSP에서 이 주소로 링크 걸면 됨)
	// 주소: http://localhost:8080/editor
	@GetMapping("/editor")
	public String showReactApp() {
		return "react_app"; // /WEB-INF/views/react_app.jsp 를 찾아감
	}
}