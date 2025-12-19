<%--
  Created by IntelliJ IDEA.
  User: 원중
  Date: 2025-12-19
  Time: 오전 11:54
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>

<html lang="ko">
<head>
  <meta charset="UTF-8"/>
  <title>내 작업물</title>
  <link rel="stylesheet" href="${pageContext.request.contextPath}/css/posts.css"/>
</head>
<body>

<%@ include file="/WEB-INF/views/common/header.jsp" %>

<div class="page">
  <div class="page-header">
    <h2 class="page-title">내 작업물</h2>

    <div class="page-actions">

      <!-- 정렬 -->
      <form method="get" action="${pageContext.request.contextPath}/posts">
        <input type="hidden" name="keyword" value="${keyword}"/>

        <select name="sort" class="sort-select" onchange="this.form.submit()">
          <option value="latest" ${sort == 'latest' ? 'selected' : ''}>최신순</option>
          <option value="title" ${sort == 'title' ? 'selected' : ''}>제목순</option>
        </select>
      </form>

      <!-- Create 드롭다운 버튼 (beginner disabled, expert로만 이동) -->
      <div class="create-dropdown" onclick="event.stopPropagation()">
        <button type="button" class="btn-primary" onclick="toggleCreateMenu()">
          + Create
        </button>

        <div id="createMenu" class="dropdown-menu">
          <button type="button" class="dropdown-item disabled" disabled>
            Beginner (준비중)
          </button>
          <button type="button" class="dropdown-item"
                  onclick="location.href='${pageContext.request.contextPath}/posts/new?mode=EXPERT'">
            Expert
          </button>
        </div>
      </div>
  </div>
  </div>

  <c:choose>
    <c:when test="${empty list}">
      <div class="empty-box">
        아직 만든 작업물이 없습니다. 오른쪽 상단에서 새로운 작업을 시작하세요.
      </div>
    </c:when>

    <c:otherwise>
      <div class="card-grid">
        <c:forEach var="b" items="${list}">
          <div class="post-card"
               onclick="location.href='${pageContext.request.contextPath}/posts/${b.id}'">
            <div class="card-color" data-seed="${b.id}"></div>

            <div class="card-body">
              <div class="card-title">${b.title}</div>

              <div class="card-meta">
                <div>생성일:
                  <fmt:formatDate value="${b.createdAtDate}" pattern="yyyy.MM.dd"/>
                </div>

                <c:if test="${b.updatedAt != null}">
                  <div>수정일:
                    <fmt:formatDate value="${b.updatedAtDate}" pattern="yyyy.MM.dd"/>
                  </div>
                </c:if>

                <div class="mode-tag">
                  Mode: ${b.mode}
                </div>

              </div>
            </div>

            <!-- ⋮ 메뉴 (카드 클릭 방지) -->
            <div class="card-menu" onclick="event.stopPropagation()">
              <button type="button" class="icon-btn" onclick="toggleCardMenu(this)">⋮</button>

              <div class="menu-dropdown">
                <form action="${pageContext.request.contextPath}/posts/${b.id}/delete"
                      method="post"
                      onsubmit="return confirm('정말 삭제하시겠습니까?');">
                  <button type="submit" class="danger">삭제</button>
                </form>
              </div>
            </div>

          </div>
        </c:forEach>
      </div>

      <!-- 페이지네이션 -->
      <c:if test="${totalPages > 1}">
        <div class="pagination">

          <!-- 이전 -->
          <c:if test="${currentPage > 1}">
            <a href="?page=${currentPage - 1}&keyword=${keyword}&sort=${sort}">«</a>
          </c:if>

          <!-- 페이지 번호 -->
          <c:forEach begin="1" end="${totalPages}" var="p">
            <a href="?page=${p}&keyword=${keyword}&sort=${sort}"
               class="${p == currentPage ? 'active' : ''}">
                ${p}
            </a>
          </c:forEach>

          <!-- 다음 -->
          <c:if test="${currentPage < totalPages}">
            <a href="?page=${currentPage + 1}&keyword=${keyword}&sort=${sort}">»</a>
          </c:if>

        </div>
      </c:if>
    </c:otherwise>
  </c:choose>

</div>

<script src="${pageContext.request.contextPath}/js/posts.js"></script>
</body>
</html>
