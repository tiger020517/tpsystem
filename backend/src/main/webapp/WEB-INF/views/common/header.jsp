<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>

<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>Header</title>

    <link rel="stylesheet"
          href="${pageContext.request.contextPath}/css/header.css">
</head>
<body>

<header class="header">
    <!-- 왼쪽 : 로고 -->
    <div class="header-left">
        <a href="${pageContext.request.contextPath}/posts" class="logo-text">
            TSPsystem
        </a>
    </div>

    <!-- 오른쪽 : 검색 + 프로필 -->
    <div class="header-right">

        <!-- 검색 -->
        <form class="header-search" action="${pageContext.request.contextPath}/posts" method="get">

            <div class="search-wrapper">
                <input type="text"
                       name="keyword"
                       placeholder="Search..."
                       value="${param.keyword}">

                <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
            </div>

        </form>

        <!-- 프로필 -->
        <div class="profile-wrapper">

            <!-- 프로필 이미지 -->
            <div class="profile" >
                <c:choose>
                    <c:when test="${not empty sessionScope.loginMember.profileImage}">
                        <img src="${pageContext.request.contextPath}/images/profile/${sessionScope.loginMember.profileImage}"
                             onerror="this.src='${pageContext.request.contextPath}/images/profile/default-profile1.jpg'"
                             class="profile-img"
                             alt="profile">
                    </c:when>
                    <c:otherwise>
                        <img src="${pageContext.request.contextPath}/images/profile/default-profile1.jpg"
                             class="profile-img"
                             alt="profile">
                    </c:otherwise>
                </c:choose>
            </div>

            <!-- 드롭다운 -->
            <div class="profile-dropdown">
                <a href="${pageContext.request.contextPath}/profile" class="dropdown-item">
                    Profile
                </a>

                <a href="${pageContext.request.contextPath}/logout" class="dropdown-item logout">
                    Logout
                </a>
            </div>
        </div>
    </div>
</header>

</body>
</html>
