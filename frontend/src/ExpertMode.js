import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom"; // 라우터 훅
import Editor from "@monaco-editor/react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

// --- [A] DSL 파서 (Text -> JSON Object) ---
const parseDSL = (text) => {
  const lines = text.split("\n");
  const data = {
    step1: "", step2: "", step3: [], step4: {}, step5: [], step6: {}, step7: ""
  };

  lines.forEach((line) => {
    const l = line.trim();
    if (!l) return;

    if (l.startsWith("P:")) {
      data.step1 = l.substring(2).trim();
    } else if (l.startsWith("S:")) {
      data.step2 = l.substring(2).trim();
    } else if (l.startsWith("C:")) {
      const content = l.substring(2).trim();
      const parts = content.split("->");
      const namePart = parts[0].trim();
      const detail = parts[1] ? parts[1].trim() : "";
      
      let weight = 0;
      let name = namePart;
      const match = namePart.match(/\((\d+)%\)/);
      if (match) {
        weight = match[1];
        name = namePart.replace(match[0], "").trim();
      }
      const id = Date.now() + Math.random();
      data.step3.push({ id, name, weight });
      data.step4[id] = detail;
    } else if (l.startsWith("A:")) {
      const content = l.substring(2).trim();
      const parts = content.split("->");
      const id = Date.now() + Math.random();
      data.step5.push({ id, name: parts[0].trim() });
      data.step6[id] = parts[1] ? parts[1].trim() : "";
    } else if (l.startsWith("SOL:")) {
      data.step7 = l.substring(4).trim();
    }
  });
  return data;
};

// --- [B] DSL 생성기 (JSON Object -> Text) ---
const generateDSL = (data) => {
  let dsl = "";
  if (data.step1) dsl += `P: ${data.step1}\n`;
  if (data.step2) dsl += `S: ${data.step2}\n\n`;

  if (data.step3 && Array.isArray(data.step3)) {
    data.step3.forEach(item => {
      const detail = data.step4[item.id] || "";
      dsl += `C: ${item.name} (${item.weight}%) -> ${detail}\n`;
    });
    dsl += "\n";
  }

  if (data.step5 && Array.isArray(data.step5)) {
    data.step5.forEach(item => {
      const detail = data.step6[item.id] || "";
      dsl += `A: ${item.name} -> ${detail}\n`;
    });
    dsl += "\n";
  }

  if (data.step7) dsl += `SOL: ${data.step7}`;
  return dsl;
};

const ExpertMode = () => {
  const location = useLocation();
  const [code, setCode] = useState(`P: 로딩중...`);
  const mermaidRef = useRef(null);
  const fileInputRef = useRef(null);

  // --- [1] 데이터 로딩 (Load) ---
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("id");

    if (id) {
      // 기존 글 불러오기
      fetch(`/W25_22200182_1/api/board/${id}`)
        .then(res => res.json())
        .then(result => {
          if (result.status === "success") {
            const board = result.data;
            if (board.content) {
              const jsonContent = JSON.parse(board.content);
              const dslText = generateDSL(jsonContent);
              setCode(dslText);
            }
          }
        })
        .catch(err => console.error("Load Error:", err));
    } else {
        // 새 글일 때 기본 템플릿
        setCode(`P: 프로젝트 배포 실패
S: DevOps, Network

C: 설정 오류 (50%) -> Netlify 설정값 오타
C: 권한 문제 (50%) -> Github 토큰 만료

A: 공식 문서 -> 설정값 크로스 체크
A: 깃허브 재연동 -> 토큰 갱신 및 권한 부여

SOL: 문서를 보고 설정을 고친 뒤, 토큰을 갱신하여 재배포한다.`);
    }
  }, [location]);

  // --- [2] JSON 다운로드 ---
  const handleDownload = () => {
    try {
      const jsonData = parseDSL(code);
      const jsonString = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = `TPSystem_Expert_${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    } catch (e) {
      alert("데이터 변환 중 오류가 발생했습니다.");
    }
  };

  // --- [3] JSON 업로드 ---
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        const dslText = generateDSL(json);
        setCode(dslText);
        alert("파일을 불러와서 DSL로 변환했습니다!");
      } catch (err) {
        alert("JSON 파일 형식이 잘못되었습니다.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- [4] DB 저장 핸들러 ---
  const handleSave = async () => {
    const parsedData = parseDSL(code);
    if (!parsedData.step1) {
      alert("P: (문제 정의)는 필수입니다!");
      return;
    }

    const params = new URLSearchParams(location.search);
    const id = params.get("id") || 0; 

    const payload = {
      id: id,
      title: parsedData.step1,
      mode: "EXPERT",
      content: JSON.stringify(parsedData)
    };

    try {
      const response = await fetch('/W25_22200182_1/api/board/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (result.status === 'success') {
        alert("전문가 모드 저장 완료! 💾");
        window.location.href = "/W25_22200182_1/posts";
      } else {
        alert("저장 실패: " + result.message);
      }
    } catch (error) {
      console.error("Save Error:", error);
      alert("서버 연결 실패");
    }
  };

  // --- [5] Mermaid 생성 ---
  const generateMermaid = (formData) => {
    let diagram = `classDiagram\n  direction TB\n`;
    const pTitle = (formData.step1 || "문제미정").replace(/\s/g, "_").replace(/"/g, "'").substring(0, 15);
    const pScope = (formData.step2 || "범위미정").replace(/"/g, "'");
    diagram += `  class Root_Problem {\n    문제_정의: ${pTitle}\n    범위: ("${pScope}")\n  }\n`;

    if(formData.step3) {
        formData.step3.forEach((item, index) => {
          const className = `Component_${index + 1}`;
          const name = (item.name || "요소").replace(/\s/g, "_");
          const detail = (formData.step4[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);
          diagram += `  class ${className} {\n    요소: ${name}\n    비중: ${item.weight}%\n    Detail: ("${detail}")\n  }\n`;
          diagram += `  Root_Problem --> ${className}\n`;
        });
    }

    if(formData.step5) {
        formData.step5.forEach((item, index) => {
          const className = `Ability_${index + 1}`;
          const name = (item.name || "능력").replace(/\s/g, "_");
          const detail = (formData.step6[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);
          diagram += `  class ${className} {\n    능력: ${name}\n    활용: ("${detail}")\n  }\n`;
        });
    }

    // 1:1 연결
    if(formData.step3 && formData.step5) {
        formData.step3.forEach((_, cIdx) => {
            let targetIdx = cIdx;
            if (targetIdx >= formData.step5.length) targetIdx = formData.step5.length - 1;
            if (formData.step5[targetIdx]) {
                diagram += `  Component_${cIdx + 1} --> Ability_${targetIdx + 1}\n`;
            }
        });
    }

    const solText = (formData.step7 || "해결책미정").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 30);
    diagram += `  class Final_Solution {\n    결론: "${solText}"\n    한마디: (해결되길 바랍니다)\n  }\n`;

    if(formData.step5) {
        formData.step5.forEach((_, aIdx) => {
          diagram += `  Ability_${aIdx + 1} --> Final_Solution\n`;
        });
    }

    return diagram;
  };

  useEffect(() => {
    if (mermaidRef.current) {
      mermaidRef.current.removeAttribute("data-processed");
      mermaidRef.current.innerHTML = "";
      try {
        const parsedData = parseDSL(code);
        const mermaidCode = generateMermaid(parsedData);
        mermaid.render("mermaid-expert-" + Date.now(), mermaidCode).then((res) => {
          mermaidRef.current.innerHTML = res.svg;
        });
      } catch (e) { console.log("Drawing...", e); }
    }
  }, [code]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ flex: 1, borderRight: "1px solid #ddd", display: 'flex', flexDirection: 'column' }}>
        <div style={{padding: '10px', background: '#282c34', color:'white', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span>TPSystem Expert Mode (DSL)</span>
            
            <div style={{display:'flex', gap:'10px'}}>
                {/* JSON 저장/불러오기 */}
                <button onClick={handleDownload} style={{padding:'5px 10px', cursor:'pointer'}}>JSON 내보내기</button>
                <button onClick={() => fileInputRef.current.click()} style={{padding:'5px 10px', cursor:'pointer'}}>JSON 가져오기</button>
                <input type="file" accept=".json" ref={fileInputRef} style={{display:'none'}} onChange={handleUpload}/>
                
                {/* 나가기 버튼 */}
                <button 
                    onClick={() => window.location.href = "/W25_22200182_1/posts"}
                    style={{padding:'5px 10px', background:'#dc3545', color:'white', border:'none', borderRadius:'4px', cursor:'pointer'}}
                >
                    나가기
                </button>

                {/* 저장 버튼 */}
                <button onClick={handleSave} style={{padding:'5px 15px', background:'#4caf50', color:'white', border:'none', cursor:'pointer', borderRadius:'4px'}}>
                  DB 저장
                </button>
            </div>
        </div>
        <Editor
          height="100%"
          defaultLanguage="yaml"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{ minimap: { enabled: false }, fontSize: 14, wordWrap: "on" }}
        />
      </div>
      <div style={{ flex: 1, padding: "20px", background: "#f8f9fa", display:'flex', justifyContent:'center', alignItems:'start', overflow:'auto' }}>
        <div ref={mermaidRef} style={{width:'100%'}}></div>
      </div>
    </div>
  );
};

export default ExpertMode;