import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom"; // 라우터 훅
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

const BeginnerMode = () => {
  const [step, setStep] = useState(1);
  const location = useLocation(); // URL 파라미터 읽기용
  const fileInputRef = useRef(null); // 파일 업로드용
  const mermaidRef = useRef(null);   // Mermaid 렌더링용

  // 7단계 데이터 구조
  const [formData, setFormData] = useState({
    step1: "", 
    step2: "", 
    step3: [{ id: 1, name: "", weight: 0 }], 
    step4: {}, 
    step5: [{ id: 1, name: "" }], 
    step6: {}, 
    step7: "", 
  });

  // --- [1] 데이터 로딩 (Load) ---
  useEffect(() => {
    // HashRouter 내부의 쿼리 스트링(?id=5) 읽기
    const params = new URLSearchParams(location.search);
    const id = params.get("id");

	console.log("현재 URL ID:", id);
    if (id) {
      // 백엔드 API 호출 (프로젝트 이름 포함)
      fetch(`/W25_22200182_1/api/board/${id}`)
        .then((res) => res.json())
        .then((result) => {
		  console.log("서버 응답:", result);
          if (result.status === "success") {
            const board = result.data;
			console.log("DB Content 내용:", board.content);
            if (board.content) {
              // DB의 JSON 문자열을 객체로 변환하여 상태 적용
              const parsedData = JSON.parse(board.content);
              setFormData(parsedData);
            }
          } else {
            console.error("Load failed:", result.message);
          }
        })
        .catch((err) => console.error("API Error:", err));
    }
  }, [location]);

  // --- [2] 입력 핸들러 ---
  const handleTextChange = (e, field) => {
    setFormData({ ...formData, [field]: e.target.value });
  };
  const addItem = (stepKey) => {
    const newItem = { id: Date.now(), name: "", weight: 0 };
    setFormData({ ...formData, [stepKey]: [...formData[stepKey], newItem] });
  };
  const removeItem = (stepKey, id) => {
    setFormData({ ...formData, [stepKey]: formData[stepKey].filter(i => i.id !== id) });
  };
  const handleItemChange = (stepKey, id, field, value) => {
    const updated = formData[stepKey].map(i => i.id === id ? { ...i, [field]: value } : i);
    setFormData({ ...formData, [stepKey]: updated });
  };
  const handleDetailChange = (stepKey, parentId, value) => {
    setFormData({ ...formData, [stepKey]: { ...formData[stepKey], [parentId]: value } });
  };

  // --- [3] JSON 파일 다운로드 (Export) ---
  const handleDownload = () => {
    const jsonString = JSON.stringify(formData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `TPSystem_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };

  // --- [4] JSON 파일 업로드 (Import) ---
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        setFormData(json);
        alert("파일을 성공적으로 불러왔습니다!");
      } catch (err) {
        console.error(err);
        alert("JSON 파일 형식이 잘못되었습니다.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // 초기화
  };

  // --- [5] DB 저장 핸들러 (Save) ---
  const handleSave = async () => {
    if (!formData.step1) {
      alert("1단계 문제 정의는 필수입니다!");
      return;
    }

    const params = new URLSearchParams(location.search);
    const id = params.get("id") || 0; // ID가 있으면 수정, 없으면 0(생성)

    const payload = {
      id: id, 
      title: formData.step1,
      mode: "BEGINNER",
      content: JSON.stringify(formData), 
    };

    try {
      const response = await fetch('/W25_22200182_1/api/board/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (result.status === 'success') {
        alert("성공적으로 저장되었습니다! 💾");
        // 저장 후 메인 게시판으로 이동
        window.location.href = "/W25_22200182_1/posts";
      } else {
        alert("저장 실패: " + result.message);
      }
    } catch (error) {
      console.error("Save Error:", error);
      alert("서버 연결 실패");
    }
  };

  // --- [6] Mermaid 생성 로직 ---
  const generateMermaid = () => {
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

  useEffect(() => {
    if (mermaidRef.current) {
      mermaidRef.current.removeAttribute("data-processed");
      mermaidRef.current.innerHTML = "";
      try {
        const content = generateMermaid();
        mermaid.render("mermaid-svg-" + Date.now(), content).then((res) => {
          mermaidRef.current.innerHTML = res.svg;
        });
      } catch (e) { console.log("Drawing...", e); }
    }
  }, [formData, step]);

  // --- [7] UI 렌더링 ---
  const renderStep = () => {
    switch (step) {
      case 1: return (
        <div>
          <h4>1단계: 문제 정의 (Class Attribute)</h4>
          <input className="form-input" value={formData.step1} onChange={(e) => handleTextChange(e, "step1")} placeholder="문제의 핵심을 한 문장으로" />
        </div>
      );
      case 2: return (
        <div>
          <h4>2단계: 문제 범위 (Class Method)</h4>
          <input className="form-input" value={formData.step2} onChange={(e) => handleTextChange(e, "step2")} placeholder="예: Frontend, Network" />
        </div>
      );
      case 3: return (
        <div>
          <h4>3단계: 분석 요소 (Component 생성)</h4>
          {formData.step3.map((item, idx) => (
            <div key={item.id} className="dynamic-row">
              <span style={{alignSelf:'center', fontWeight:'bold', marginRight:'5px'}}>Comp_{idx+1}</span>
              <input placeholder="요소 이름" value={item.name} onChange={(e) => handleItemChange("step3", item.id, "name", e.target.value)} />
              <input type="number" placeholder="%" value={item.weight} onChange={(e) => handleItemChange("step3", item.id, "weight", e.target.value)} style={{width: '60px'}} />
              {idx > 0 && <button onClick={() => removeItem("step3", item.id)}>-</button>}
            </div>
          ))}
          <button onClick={() => addItem("step3")}>+ Component 추가</button>
        </div>
      );
      case 4: return (
        <div>
          <h4>4단계: 요소 상세 (Component Method)</h4>
          {formData.step3.map((p, idx) => (
            <div key={p.id} className="detail-box">
              <label>Component_{idx+1} : {p.name}</label>
              <textarea placeholder="() 안에 들어갈 상세 내용" value={formData.step4[p.id] || ""} onChange={(e) => handleDetailChange("step4", p.id, e.target.value)} />
            </div>
          ))}
        </div>
      );
      case 5: return (
        <div>
          <h4>5단계: 나의 능력 (Ability 생성)</h4>
          {formData.step5.map((item, idx) => (
            <div key={item.id} className="dynamic-row">
              <span style={{alignSelf:'center', fontWeight:'bold', marginRight:'5px'}}>Ability_{idx+1}</span>
              <input placeholder="능력 이름" value={item.name} onChange={(e) => handleItemChange("step5", item.id, "name", e.target.value)} />
              {idx > 0 && <button onClick={() => removeItem("step5", item.id)}>-</button>}
            </div>
          ))}
          <button onClick={() => addItem("step5")}>+ Ability 추가</button>
        </div>
      );
      case 6: return (
        <div>
          <h4>6단계: 능력 활용 (Ability Method)</h4>
          {formData.step5.map((p, idx) => (
            <div key={p.id} className="detail-box">
              <label>Ability_{idx+1} : {p.name}</label>
              <textarea placeholder="() 안에 들어갈 활용 방안" value={formData.step6[p.id] || ""} onChange={(e) => handleDetailChange("step6", p.id, e.target.value)} />
            </div>
          ))}
        </div>
      );
      case 7: return (
        <div>
          <h4>7단계: 최종 해결책 (Solution Method)</h4>
          <textarea className="solution-area" value={formData.step7} onChange={(e) => handleTextChange(e, "step7")} placeholder="최종 해결 전략" />
        </div>
      );
      default: return null;
    }
  };

  return (
    <div className="beginner-container">
      <div className="wizard-panel">
        <div className="step-indicator">Step {step} / 7</div>
        {renderStep()}
        
        <div className="nav-buttons">
          <button disabled={step === 1} onClick={() => setStep(step - 1)}>이전</button>
          
          {/* JSON 저장/불러오기 버튼 */}
          <div style={{display:'flex', gap:'5px'}}>
            <button onClick={handleDownload} style={{background:'#6c757d', color:'white'}}>JSON 저장</button>
            <button onClick={() => fileInputRef.current.click()} style={{background:'#17a2b8', color:'white'}}>JSON 불러오기</button>
            <input type="file" accept=".json" ref={fileInputRef} style={{display: 'none'}} onChange={handleUpload} />
          </div>

          {step < 7 ? (
            <button onClick={() => setStep(step + 1)}>다음</button>
          ) : (
            <button className="btn-save" onClick={handleSave}>DB 저장</button>
          )}
        </div>

        {/* 목록으로 돌아가기 */}
        <div style={{marginTop: '20px', borderTop:'1px solid #eee', paddingTop:'10px', textAlign:'center'}}>
            <button 
                onClick={() => window.location.href = "/W25_22200182_1/posts"}
                style={{background: 'transparent', border: '1px solid #ccc', color:'#666', padding:'8px 16px', cursor:'pointer'}}
            >
                🔙 목록으로 돌아가기 (저장 안 함)
            </button>
        </div>
      </div>
      <div className="visual-panel">
        <div ref={mermaidRef} className="mermaid"></div>
      </div>
      <style>{`
        .beginner-container { display: flex; height: 100vh; font-family: sans-serif; }
        .wizard-panel { flex: 1; padding: 40px; display: flex; flex-direction: column; background: #fff; border-right: 1px solid #eee; }
        .visual-panel { flex: 1.5; background: #f8f9fa; padding: 20px; overflow: hidden; display: flex; justify-content: center; align-items: start; }
        .step-indicator { color: #888; margin-bottom: 10px; font-weight: bold; }
        .form-input { width: 100%; padding: 12px; margin: 10px 0; border: 1px solid #ddd; border-radius: 4px; }
        .dynamic-row { display: flex; gap: 10px; margin-bottom: 10px; }
        .dynamic-row input { padding: 8px; border: 1px solid #ddd; border-radius: 4px; flex: 1; }
        .detail-box { margin-bottom: 15px; }
        .detail-box label { font-weight: bold; font-size: 0.9rem; color: #444; }
        .detail-box textarea { width: 100%; height: 60px; margin-top: 5px; padding: 8px; border: 1px solid #ddd; }
        .solution-area { width: 100%; height: 200px; padding: 10px; border: 1px solid #ddd; }
        .nav-buttons { margin-top: auto; display: flex; justify-content: space-between; }
        .nav-buttons button { padding: 10px 25px; border-radius: 4px; border: 1px solid #ccc; background: #fff; cursor: pointer; }
        .btn-save { background: #007bff !important; color: #fff !important; border: none !important; }
        .mermaid { width: 100%; }
      `}</style>
    </div>
  );
};

export default BeginnerMode;