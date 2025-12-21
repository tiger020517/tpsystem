import React from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import BeginnerMode from "./BeginnerMode";
import ExpertMode from "./ExpertMode";
import "./App.css"; // 스타일 파일 (아래 CSS 추가 필요)

// 🏠 메인 선택 화면 (Landing Page)
const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <h1 className="main-title">🧠 TPSystem: 사고력 확장 플랫폼</h1>
      <p className="sub-title">당신의 사고 방식을 선택하세요.</p>
      
      <div className="card-container">
        {/* 초보자 모드 카드 */}
        <div className="mode-card beginner" onClick={() => navigate("/beginner")}>
          <div className="icon">🧙‍♂️</div>
          <h2>Beginner Mode</h2>
          <p>질문에 답하며 사고의 구조를 잡아주는<br/>친절한 가이드 모드입니다.</p>
          <button>시작하기</button>
        </div>

        {/* 전문가 모드 카드 */}
        <div className="mode-card expert" onClick={() => navigate("/expert")}>
          <div className="icon">💻</div>
          <h2>Expert Mode</h2>
          <p>나만의 DSL 문법으로<br/>빠르게 사고를 코딩하고 시각화합니다.</p>
          <button>시작하기</button>
        </div>
      </div>
      
      {/* (임시) JSP 목록으로 돌아가기 링크 */}
      <div style={{marginTop: '40px'}}>
        <a href="http://localhost:8080/posts" className="back-link">🔙 게시판 목록으로 돌아가기 (JSP)</a>
      </div>
    </div>
  );
};

// 🚦 라우터 설정
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/beginner" element={<BeginnerMode />} />
        <Route path="/expert" element={<ExpertMode />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;