<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오후 4:01
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>회원 탈퇴</title>

  <link rel="stylesheet"
        href="${pageContext.request.contextPath}/css/delete.css">
</head>
<body>

<jsp:include page="common/header.jsp"/>

<div class="delete-container">

  <h2 class="delete-title">회원 탈퇴</h2>

  <p class="delete-warning">
    정말 탈퇴하시겠습니까?
  </p>

  <form method="post"
        action="${pageContext.request.contextPath}/profile/delete">

    <input type="password"
           name="password"
           placeholder="비밀번호를 입력하세요"
           required>

    <button type="submit" class="delete-btn">
      탈퇴하기
    </button>
  </form>

  <c:if test="${not empty error}">
    <p class="error">${error}</p>
  </c:if>

</div>

</body>
</html>
