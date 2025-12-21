import React from "react";
import { HashRouter, Routes, Route } from "react-router-dom"; // BrowserRouter -> HashRouter 변경
import BeginnerMode from "./BeginnerMode";
import ExpertMode from "./ExpertMode";
import "./App.css";

// 🏠 메인 선택 화면 (JSP에서 들어왔을 때 처음 보이는 곳)
const Home = () => {
  return (
    <div className="home-container">
      <h1>🧠 TPSystem Editor</h1>
      <p>모드를 선택해주세요.</p>
      <div className="card-container">
        <div className="mode-card beginner" onClick={() => window.location.href = "#/beginner"}>
           <h2>🧙‍♂️ Beginner Mode</h2>
        </div>
        <div className="mode-card expert" onClick={() => window.location.href = "#/expert"}>
           <h2>💻 Expert Mode</h2>
        </div>
      </div>
      <div style={{marginTop: '20px'}}>
          <a href="/posts">🔙 게시판 목록으로 돌아가기</a>
      </div>
    </div>
  );
};

function App() {
  return (
    // ★ 핵심: HashRouter 사용 (주소 충돌 방지)
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/beginner" element={<BeginnerMode />} />
        <Route path="/expert" element={<ExpertMode />} />
      </Routes>
    </HashRouter>
  );
}

export default App;