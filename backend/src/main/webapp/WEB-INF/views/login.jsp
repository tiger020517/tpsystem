<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오전 10:17
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>Login</title>

    <link rel="stylesheet"
          href="${pageContext.request.contextPath}/css/login.css">
</head>
<body>

<div class="login-wrapper">
    <div class="login-box">

        <!-- 로고 -->
        <div class="logo">
            <span class="logo-text">TSPsystem</span>
        </div>

        <form method="post"
              action="${pageContext.request.contextPath}/login">

            <input type="text"
                   name="memberId"
                   placeholder="Member ID"
                   autocomplete="off"
                   required />

            <input type="password"
                   name="password"
                   placeholder="Password"
                   autocomplete="off"
                   required />

            <div class="remember">
                <label>
                    <input type="checkbox">
                    Remember me
                </label>
            </div>

            <button type="submit">Sign in</button>
        </form>

        <c:if test="${not empty error}">
            <p class="error">${error}</p>
        </c:if>

    </div>
</div>

</body>
</html>
