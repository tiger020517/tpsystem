<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>


<%
    // 서버 루트(/)로 접근했을 때
    // 로그인 페이지(/login)로 바로 이동시킴
    response.sendRedirect(request.getContextPath() + "/login");
%>

<!-- 인덱스 페이지 없다고 생각하고 바로 로그인 페이지로 보내겠습니다 -->

<!DOCTYPE html>
<html>
<head>
    <title>JSP - Hello World</title>
</head>
<body>
<h1><%= "Hello World!" %>
</h1>
<br/>
<a href="hello-servlet">Hello Servlet</a>
</body>
</html>