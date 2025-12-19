<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오후 3:20
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>Profile</title>

    <link rel="stylesheet"
          href="${pageContext.request.contextPath}/css/profile.css">
</head>
<body>

<jsp:include page="common/header.jsp"/>

<div class="profile-container">

    <!-- ===== 프로필 카드 ===== -->
    <div class="profile-card">

        <div class="profile-image-wrapper">

            <c:choose>
                <c:when test="${not empty member.profileImage}">
                    <img src="${pageContext.request.contextPath}/images/profile/${member.profileImage}"
                         class="profile-image"
                         alt="profile"
                         onerror="this.src='${pageContext.request.contextPath}/images/profile/default-profile1.jpg'">
                </c:when>
                <c:otherwise>
                    <img src="${pageContext.request.contextPath}/images/profile/default-profile1.jpg"
                         class="profile-image"
                         alt="profile">
                </c:otherwise>
            </c:choose>

            <!-- 업로드 폼 -->
            <form method="post"
                  action="${pageContext.request.contextPath}/profile/image"
                  enctype="multipart/form-data">

                <!-- 실제 파일 선택 -->
                <input type="file"
                       name="profileImage"
                       id="profileImageInput"
                       accept="image/*"
                       hidden
                       onchange="this.form.submit()">

                <!-- 설정 아이콘 -->
                <label for="profileImageInput" class="image-setting-btn">
                    <img src="${pageContext.request.contextPath}/images/settings.png"
                         alt="setting">
                </label>

            </form>
        </div>

        <div class="profile-info">
            <div class="profile-name">
                ${member.name}
            </div>

            <div class="profile-email">
                <c:choose>
                    <c:when test="${not empty member.email}">
                        ${member.email}
                    </c:when>
                    <c:otherwise>
                        email@example.com
                    </c:otherwise>
                </c:choose>
            </div>
        </div>
    </div>

    <!-- ===== 계정 설정 ===== -->
    <div class="profile-settings">

        <a href="${pageContext.request.contextPath}/profile/password" class="setting-item">
            <div class="setting-left">
                <img src="${pageContext.request.contextPath}/images/lock.png"
                     class="setting-icon">
                <span>비밀번호 변경</span>
            </div>
            <span class="setting-arrow">&gt;</span>
        </a>

        <a href="${pageContext.request.contextPath}/profile/delete"
           class="setting-item danger">
            <div class="setting-left">
                <img src="${pageContext.request.contextPath}/images/door.png"
                     class="setting-icon">
                <span>회원 탈퇴</span>
            </div>
            <span class="setting-arrow">&gt;</span>
        </a>

    </div>
</div>

</body>
</html>

<!--
<a target="_blank" href="https://icons8.com/icon/82535/settings">설정</a> 작가: <a target="_blank" href="https://icons8.com">Icons8</a>
<a target="_blank" href="https://icons8.com/icon/QfPE9qQr4Zv3/password">암호</a> 작가: <a target="_blank" href="https://icons8.com">Icons8</a>
<a target="_blank" href="https://icons8.com/icon/59781/logout">출구</a> 작가: <a target="_blank" href="https://icons8.com">Icons8</a></a>
-->