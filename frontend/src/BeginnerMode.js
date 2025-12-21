import React, { useState, useEffect, useRef } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

const BeginnerMode = () => {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    step1: "", 
    step2: "", 
    step3: [{ id: 1, name: "", weight: 0 }], 
    step4: {}, 
    step5: [{ id: 1, name: "" }], 
    step6: {}, 
    step7: "", 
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

  // --- [핵심] Mermaid 생성 로직 수정 ---
// --- [수정됨] 1:1 순서대로 연결하는 깔끔한 버전 ---
  const generateMermaid = () => {
    let diagram = `classDiagram\n  direction TB\n`;

    // 1. Root_Problem
    const pTitle = (formData.step1 || "문제미정").replace(/\s/g, "_").replace(/"/g, "'").substring(0, 15);
    const pScope = (formData.step2 || "범위미정").replace(/"/g, "'");
    
    diagram += `  class Root_Problem {\n    문제_정의: ${pTitle}\n    범위: ("${pScope}")\n  }\n`;

    // 2. Component_N (클래스 정의 및 Root 연결)
    formData.step3.forEach((item, index) => {
      const className = `Component_${index + 1}`;
      const name = (item.name || "요소").replace(/\s/g, "_");
      const detail = (formData.step4[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);
      
      diagram += `  class ${className} {\n    요소: ${name}\n    비중: ${item.weight}%\n    Detail: ("${detail}")\n  }\n`;
      diagram += `  Root_Problem --> ${className}\n`;
    });

    // 3. Ability_N (클래스 정의만 먼저 수행)
    formData.step5.forEach((item, index) => {
      const className = `Ability_${index + 1}`;
      const name = (item.name || "능력").replace(/\s/g, "_");
      const detail = (formData.step6[item.id] || "내용없음").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 20);

      diagram += `  class ${className} {\n    능력: ${name}\n    활용: ("${detail}")\n  }\n`;
    });

    // ★ [핵심 변경] 연결 로직 분리 (1:1 매칭)
    // Component 1 -> Ability 1, Component 2 -> Ability 2 ...
    // 능력이 부족하면 마지막 능력으로 연결
    formData.step3.forEach((_, cIdx) => {
        let targetIdx = cIdx; // 같은 인덱스를 찾음
        
        // 만약 능력이 요소보다 적으면, 마지막 능력으로 연결 (에러 방지)
        if (targetIdx >= formData.step5.length) {
            targetIdx = formData.step5.length - 1;
        }

        // 연결할 능력이 존재할 때만 선 그리기
        if (formData.step5[targetIdx]) {
            diagram += `  Component_${cIdx + 1} --> Ability_${targetIdx + 1}\n`;
        }
    });

    // 4. Final_Solution
    const solText = (formData.step7 || "해결책미정").replace(/"/g, "'").replace(/\n/g, " ").substring(0, 30);
    diagram += `  class Final_Solution {\n    결론: "${solText}"\n    한마디: (해결되길 바랍니다)\n  }\n`;

    // Ability -> Solution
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

  // --- 렌더링 UI (이전과 동일) ---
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
          <input className="form-input" value={formData.step2} onChange={(e) => handleTextChange(e, "step2")} placeholder="예: Frontend, Network (괄호 안에 들어갑니다)" />
        </div>
      );
      case 3: return (
        <div>
          <h4>3단계: 분석 요소 (Component 생성)</h4>
          {formData.step3.map((item, idx) => (
            <div key={item.id} className="dynamic-row">
              <span style={{alignSelf:'center', fontWeight:'bold', marginRight:'5px'}}>Component_{idx+1}</span>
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
              <textarea placeholder="괄호() 안에 들어갈 상세 내용" value={formData.step4[p.id] || ""} onChange={(e) => handleDetailChange("step4", p.id, e.target.value)} />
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
              <textarea placeholder="괄호() 안에 들어갈 활용 방안" value={formData.step6[p.id] || ""} onChange={(e) => handleDetailChange("step6", p.id, e.target.value)} />
            </div>
          ))}
        </div>
      );
      case 7: return (
        <div>
          <h4>7단계: 최종 해결책 (Solution Method)</h4>
          <textarea className="solution-area" value={formData.step7} onChange={(e) => handleTextChange(e, "step7")} placeholder="최종 해결 전략 (괄호 안에 들어갑니다)" />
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
          {step < 7 ? <button onClick={() => setStep(step + 1)}>다음</button> : <button className="btn-save" onClick={() => alert("저장 완료!")}>완료</button>}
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