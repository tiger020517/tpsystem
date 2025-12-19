<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오후 3:36
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<html>
<head>
  <title>비밀번호 변경</title>
  <link rel="stylesheet"
        href="${pageContext.request.contextPath}/css/password.css">
</head>
<body>

<jsp:include page="common/header.jsp"/>

<div class="password-container">

  <h2 class="password-title">비밀번호 변경</h2>

  <form class="password-form"
        method="post"
        action="${pageContext.request.contextPath}/profile/password">

    <input type="password"
           name="currentPassword"
           placeholder="현재 비밀번호"
           required>

    <input type="password"
           name="newPassword"
           placeholder="새 비밀번호"
           required>

    <input type="password"
           name="confirmPassword"
           placeholder="새 비밀번호 확인"
           required>

    <button type="submit">변경하기</button>
  </form>

  <c:if test="${not empty error}">
    <p class="error">${error}</p>
  </c:if>

  <c:if test="${not empty success}">
    <p class="success">${success}</p>
  </c:if>

</div>
</body>
</html>
