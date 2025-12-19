<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오후 4:31
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>Sign up</title>

  <link rel="stylesheet"
        href="${pageContext.request.contextPath}/css/login.css">
</head>
<body>

<div class="login-wrapper">
  <div class="login-box">

    <div class="logo">
      <a href="${pageContext.request.contextPath}/login"
         class="logo-text">
        Sign up
      </a>
    </div>

    <form method="post"
          action="${pageContext.request.contextPath}/signup">

      <input type="text" name="memberId" placeholder="Member ID" required>
      <input type="password" name="password" placeholder="Password" required>
      <input type="password" name="confirmPassword" placeholder="Confirm Password" required>
      <input type="text" name="name" placeholder="Name" required>
      <input type="email" name="email" placeholder="Email" required>

      <button type="submit">Create Account</button>
    </form>

    <c:if test="${not empty error}">
      <p class="error">${error}</p>
    </c:if>

  </div>
</div>

</body>
</html>

