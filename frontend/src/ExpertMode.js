import React, { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import mermaid from "mermaid";
// 위에 만든 parseDSL 함수가 같은 파일에 있다고 가정하거나 import 하세요.
// import { parseDSL } from "./utils/dslParser"; 

mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

// --- 아까 만든 파서 함수 (여기 포함시킴) ---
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
      let namePart = parts[0].trim();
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

const ExpertMode = () => {
  // 초기값: 사용자가 바로 이해할 수 있는 템플릿 제공
  const [code, setCode] = useState(`P: 프로젝트 배포 실패
S: DevOps, Network

C: 설정 오류 (50%) -> Netlify 설정값 오타
C: 권한 문제 (50%) -> Github 토큰 만료

A: 공식 문서 -> 설정값 크로스 체크
A: 깃허브 재연동 -> 토큰 갱신 및 권한 부여

SOL: 문서를 보고 설정을 고친 뒤, 토큰을 갱신하여 재배포한다.`);

  const mermaidRef = useRef(null);

  // --- Mermaid 생성 로직 (BeginnerMode와 100% 동일하게 유지) ---
  const generateMermaid = (formData) => {
    let diagram = `classDiagram\n  direction TB\n`;

    const pTitle = (formData.step1 || "문제미정").replace(/\s/g, "_").replace(/"/g, "'").substring(0, 15);
    const pScope = (formData.step2 || "범위미정").replace(/"/g, "'");
    diagram += `  class Root_Problem {\n    문제_정의: ${pTitle}\n    범위: ("${pScope}")\n  }\n`;

    formData.step3.forEach((item, index) => {
      const className = `Component_${index + 1}`;
      const name = (item.name || "요소").replace(/\s/g, "_");
      const detail = (formData.step4[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);
      diagram += `  class ${className} {\n    요소: ${name}\n    비중: ${item.weight}%\n    Detail: ("${detail}")\n  }\n`;
      diagram += `  Root_Problem --> ${className}\n`;
    });

    formData.step5.forEach((item, index) => {
      const className = `Ability_${index + 1}`;
      const name = (item.name || "능력").replace(/\s/g, "_");
      const detail = (formData.step6[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);
      diagram += `  class ${className} {\n    능력: ${name}\n    활용: ("${detail}")\n  }\n`;
    });

    // 1:1 연결 로직
    formData.step3.forEach((_, cIdx) => {
        let targetIdx = cIdx;
        if (targetIdx >= formData.step5.length) targetIdx = formData.step5.length - 1;
        if (formData.step5[targetIdx]) {
            diagram += `  Component_${cIdx + 1} --> Ability_${targetIdx + 1}\n`;
        }
    });

    const solText = (formData.step7 || "해결책미정").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 30);
    diagram += `  class Final_Solution {\n    결론: "${solText}"\n    한마디: (해결되길 바랍니다)\n  }\n`;

    formData.step5.forEach((_, aIdx) => {
      diagram += `  Ability_${aIdx + 1} --> Final_Solution\n`;
    });

    return diagram;
  };

  // --- 실시간 변환 효과 ---
  useEffect(() => {
    if (mermaidRef.current) {
      mermaidRef.current.removeAttribute("data-processed");
      mermaidRef.current.innerHTML = "";
      try {
        // 1. DSL 텍스트 -> 데이터 구조로 파싱
        const parsedData = parseDSL(code);
        // 2. 데이터 구조 -> Mermaid 코드로 변환
        const mermaidCode = generateMermaid(parsedData);
        // 3. 렌더링
        mermaid.render("mermaid-expert-" + Date.now(), mermaidCode).then((res) => {
          mermaidRef.current.innerHTML = res.svg;
        });
      } catch (e) { console.log("Parsing/Drawing...", e); }
    }
  }, [code]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* 왼쪽: DSL 에디터 */}
      <div style={{ flex: 1, borderRight: "1px solid #ddd" }}>
        <Editor
          height="100%"
          defaultLanguage="yaml"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            wordWrap: "on"
          }}
        />
      </div>
      {/* 오른쪽: 시각화 뷰어 */}
      <div style={{ flex: 1, padding: "20px", background: "#f8f9fa", display:'flex', justifyContent:'center', alignItems:'start' }}>
        <div ref={mermaidRef} style={{width:'100%'}}></div>
      </div>
    </div>
  );
};

export default ExpertMode;