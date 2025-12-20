import React, { useState, useEffect, useRef } from "react";
import mermaid from "mermaid";

// Mermaid 초기 설정
mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

const BeginnerMode = () => {
  const [step, setStep] = useState(1);

  // 7단계 데이터 상태
  const [formData, setFormData] = useState({
    step1: "", // 문제 정의
    step2: "", // 문제 범위
    step3: [{ id: 1, name: "", weight: 0 }], // 분석 요소들 (노드 생성용)
    step4: {}, // 분석 요소 상세 (노드 내부 텍스트)
    step5: [{ id: 1, name: "" }], // 능력 범위들 (노드 생성용)
    step6: {}, // 능력 상세 (노드 내부 텍스트)
    step7: "", // 최종 해결책
  });

  const mermaidRef = useRef(null);

  // --- 입력 핸들러 ---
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

  const totalWeight = formData.step3.reduce((acc, cur) => acc + Number(cur.weight), 0);

  // --- [핵심] Mermaid 다이어그램 생성 로직 ---
  const generateMermaid = () => {
    let diagram = `classDiagram\n  direction TB\n`;

    // 1 & 2단계: 최상위 문제 정의 클래스
    const safeProblem = (formData.step1 || "Problem").replace(/\s/g, "_").substring(0, 15);
    const safeScope = (formData.step2 || "None").replace(/\s/g, "_");
    
    diagram += `  class Root_Problem {\n    +Definition: ${safeProblem}\n    +Scope: ${safeScope}\n  }\n`;

    // 3 & 4단계: 분석 요소별 독립 클래스 생성
    formData.step3.forEach((item) => {
      const nodeName = `Analysis_${item.id}`;
      const title = (item.name || "Factor").replace(/\s/g, "_");
      const detail = (formData.step4[item.id] || "TBD").replace(/\n/g, " ").replace(/\s/g, "_").substring(0, 20);
      
      diagram += `  class ${nodeName} {\n    <<${title}>>\n    +Weight: ${item.weight}%\n    +Detail: ${detail}\n  }\n`;
      diagram += `  Root_Problem <|-- ${nodeName}\n`;
    });

    // 5 & 6단계: 능력별 독립 클래스 생성
    formData.step5.forEach((item) => {
      const nodeName = `Resource_${item.id}`;
      const title = (item.name || "Capability").replace(/\s/g, "_");
      const detail = (formData.step6[item.id] || "TBD").replace(/\n/g, " ").replace(/\s/g, "_").substring(0, 20);
      
      diagram += `  class ${nodeName} {\n    <<${title}>>\n    +How_to: ${detail}\n  }\n`;
      
      // 모든 분석 노드와 연결하여 계층 구조 형성
      formData.step3.forEach(p => {
        diagram += `  Analysis_${p.id} <|-- ${nodeName}\n`;
      });
    });

    // 7단계: 최종 해결책 클래스
    const solutionText = (formData.step7 || "TBD").replace(/\n/g, " ").replace(/\s/g, "_").substring(0, 30);
    diagram += `  class Final_Solution {\n    +Strategy: ${solutionText}\n  }\n`;
    
    formData.step5.forEach(s => {
      diagram += `  Resource_${s.id} <|-- Final_Solution\n`;
    });

    return diagram;
  };

  // 실시간 렌더링 효과
  useEffect(() => {
    if (mermaidRef.current) {
      mermaidRef.current.removeAttribute("data-processed");
      mermaidRef.current.innerHTML = "";
      try {
        const content = generateMermaid();
        mermaid.render("mermaid-svg-" + Date.now(), content).then((res) => {
          mermaidRef.current.innerHTML = res.svg;
        });
      } catch (e) { console.log("Rendering error...", e); }
    }
  }, [formData, step]);

  const renderStep = () => {
    switch (step) {
      case 1: return (
        <div>
          <h4>1단계: 문제 정의</h4>
          <input className="form-input" value={formData.step1} onChange={(e) => handleTextChange(e, "step1")} placeholder="무엇이 문제인가요?" />
        </div>
      );
      case 2: return (
        <div>
          <h4>2단계: 문제 범위</h4>
          <input className="form-input" value={formData.step2} onChange={(e) => handleTextChange(e, "step2")} placeholder="어떤 분야의 문제인가요? (예: 학업, 업무)" />
        </div>
      );
      case 3: return (
        <div>
          <h4>3단계: 분석 요소 (추가 시 새 노드 생성)</h4>
          {formData.step3.map((item, idx) => (
            <div key={item.id} className="dynamic-row">
              <input placeholder="요소 명칭" value={item.name} onChange={(e) => handleItemChange("step3", item.id, "name", e.target.value)} />
              <input type="number" placeholder="%" value={item.weight} onChange={(e) => handleItemChange("step3", item.id, "weight", e.target.value)} style={{width: '60px'}} />
              {idx > 0 && <button onClick={() => removeItem("step3", item.id)}>-</button>}
            </div>
          ))}
          <button onClick={() => addItem("step3")}>+ 요소 추가</button>
        </div>
      );
      case 4: return (
        <div>
          <h4>4단계: 요소별 상세 기술 (노드 내부 반영)</h4>
          {formData.step3.map((p) => (
            <div key={p.id} className="detail-box">
              <label>📌 {p.name || "Factor"}</label>
              <textarea value={formData.step4[p.id] || ""} onChange={(e) => handleDetailChange("step4", p.id, e.target.value)} />
            </div>
          ))}
        </div>
      );
      case 5: return (
        <div>
          <h4>5단계: 나의 능력 (추가 시 새 노드 생성)</h4>
          {formData.step5.map((item, idx) => (
            <div key={item.id} className="dynamic-row">
              <input placeholder="능력/스택 명칭" value={item.name} onChange={(e) => handleItemChange("step5", item.id, "name", e.target.value)} />
              {idx > 0 && <button onClick={() => removeItem("step5", item.id)}>-</button>}
            </div>
          ))}
          <button onClick={() => addItem("step5")}>+ 능력 추가</button>
        </div>
      );
      case 6: return (
        <div>
          <h4>6단계: 능력 활용 상세 (노드 내부 반영)</h4>
          {formData.step5.map((p) => (
            <div key={p.id} className="detail-box">
              <label>🛠 {p.name || "Skill"}</label>
              <textarea value={formData.step6[p.id] || ""} onChange={(e) => handleDetailChange("step6", p.id, e.target.value)} />
            </div>
          ))}
        </div>
      );
      case 7: return (
        <div>
          <h4>7단계: 최종 해결책</h4>
          <textarea className="solution-area" value={formData.step7} onChange={(e) => handleTextChange(e, "step7")} placeholder="전체적인 해결 전략을 적어주세요." />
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
          {step < 7 ? <button onClick={() => setStep(step + 1)}>다음</button> : <button className="btn-save" onClick={() => alert("저장되었습니다!")}>완료</button>}
        </div>
      </div>
      <div className="visual-panel">
        <div ref={mermaidRef} className="mermaid"></div>
      </div>
      <style>{`
        .beginner-container { display: flex; height: 100vh; font-family: sans-serif; }
        .wizard-panel { flex: 1; padding: 40px; display: flex; flex-direction: column; background: #fff; border-right: 1px solid #eee; }
        .visual-panel { flex: 1.5; background: #f8f9fa; padding: 20px; overflow: auto; display: flex; justify-content: center; }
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
        .mermaid { width: 100%; height: 100%; }
      `}</style>
    </div>
  );
};

export default BeginnerMode;