<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오전 11:54
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" %>


<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>List</title>
</head>
<body>

<h1>로그인 성공</h1>

<p>
  환영합니다,
  <strong>${sessionScope.loginMember.name}</strong> 님
</p>

<p>이 페이지는 로그인한 사용자만 접근 가능합니다.</p>
<hr>

<a href="${pageContext.request.contextPath}/logout">
  로그아웃
</a>

</body>
</html>
