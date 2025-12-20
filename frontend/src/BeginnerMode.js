import React, { useState, useEffect, useRef } from "react";
import mermaid from "mermaid";

// Mermaid 초기화
mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
  class: { useMaxWidth: false },
});

const BeginnerMode = () => {
  const [step, setStep] = useState(1); // 현재 단계 (1~7)

  // 7단계 데이터 상태 관리
  const [formData, setFormData] = useState({
    step1: "", // 문제 정의
    step2: [], // 문제 범위 (배열)
    step3: [{ id: 1, name: "", weight: 0 }], // 분석 요소 (동적 추가)
    step4: {}, // 분석 상세 ({ id: "내용" })
    step5: [{ id: 1, name: "" }], // 능력 범위 (동적 추가)
    step6: {}, // 능력 상세 ({ id: "내용" })
    step7: "", // 해결책
  });

  const mermaidRef = useRef(null);

  // --- 핸들러 함수들 ---

  // 텍스트 입력 핸들러
  const handleTextChange = (e, field) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  // Step 2 (범위) - 쉼표로 구분해서 배열로 저장
  const handleStep2Change = (e) => {
    setFormData({ ...formData, step2: e.target.value.split(",") });
  };

  // 동적 항목 추가 (Step 3, 5)
  const addItem = (stepKey) => {
    const newItem = { id: Date.now(), name: "", weight: 0 };
    setFormData({
      ...formData,
      [stepKey]: [...formData[stepKey], newItem],
    });
  };

  // 동적 항목 삭제
  const removeItem = (stepKey, id) => {
    setFormData({
      ...formData,
      [stepKey]: formData[stepKey].filter((item) => item.id !== id),
    });
  };

  // 동적 항목 입력 핸들러 (이름, 가중치)
  const handleItemChange = (stepKey, id, field, value) => {
    const updatedItems = formData[stepKey].map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setFormData({ ...formData, [stepKey]: updatedItems });
  };

  // 종속 항목 입력 핸들러 (Step 4, 6)
  const handleDetailChange = (stepKey, parentId, value) => {
    setFormData({
      ...formData,
      [stepKey]: { ...formData[stepKey], [parentId]: value },
    });
  };

  // 가중치 총합 계산
  const totalWeight = formData.step3.reduce((acc, cur) => acc + Number(cur.weight), 0);

  // --- Mermaid 변환 로직 (요청하신 4개 클래스 구조) ---
  const generateMermaid = () => {
    // 1. 문제 기술 & 범위
    const class1 = `
    class Problem_Definition {
      Title: ${formData.step1.substring(0, 15)}...
      Scope: [${formData.step2.join(", ")}]
    }`;

    // 2. 분석 요소 (Step 3 + 4)
    const analysisMembers = formData.step3.map((item) => {
      const detail = formData.step4[item.id] || "미작성";
      // 공백/특수문자 처리
      const safeName = item.name.replace(/\s/g, "_");
      const safeDetail = detail.substring(0, 10).replace(/\s/g, "_") + "...";
      return `+${safeName} : ${item.weight}% -> ${safeDetail}`;
    });

    const class2 = `
    class Problem_Analysis {
      ${analysisMembers.join("\n      ")}
    }`;

    // 3. 능력 (Step 5 + 6)
    const skillMembers = formData.step5.map((item) => {
        const detail = formData.step6[item.id] || "미작성";
        const safeName = item.name.replace(/\s/g, "_");
        const safeDetail = detail.substring(0, 10).replace(/\s/g, "_") + "...";
        return `+${safeName} : ${safeDetail}`;
    });

    const class3 = `
    class My_Capabilities {
        ${skillMembers.join("\n      ")}
    }`;

    // 4. 해결책 (Step 7)
    const class4 = `
    class Solution {
      Strategy: ${formData.step7.substring(0, 20).replace(/\n/g, " ")}...
    }`;

    return `classDiagram
    direction TB
    ${class1}
    ${class2}
    ${class3}
    ${class4}
    
    Problem_Definition --> Problem_Analysis
    Problem_Analysis --> My_Capabilities
    My_Capabilities --> Solution
    `;
  };

  // 실시간 렌더링
  useEffect(() => {
    if (mermaidRef.current) {
      mermaidRef.current.removeAttribute("data-processed");
      mermaidRef.current.innerHTML = "";
      try {
        const graph = generateMermaid();
        mermaid.render("mermaid-beginner-" + Date.now(), graph).then((res) => {
          mermaidRef.current.innerHTML = res.svg;
        });
      } catch (err) {
        console.log("Typing...");
      }
    }
  }, [formData, step]); // 데이터나 단계가 바뀔 때마다 다시 그림

  // --- 화면 렌더링 (Step별 분기) ---
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div>
            <h4>1단계: 문제 정의</h4>
            <p>지금 겪고 있는 문제를 한 문장으로 정의해주세요.</p>
            <input
              type="text"
              className="form-input"
              value={formData.step1}
              onChange={(e) => handleTextChange(e, "step1")}
              placeholder="예: MVP 출시가 예상보다 늦어지고 있다."
            />
          </div>
        );
      case 2:
        return (
          <div>
            <h4>2단계: 문제 범위</h4>
            <p>이 문제가 영향을 미치는 도메인을 쉼표(,)로 구분해 적어주세요.</p>
            <input
              type="text"
              className="form-input"
              value={formData.step2}
              onChange={handleStep2Change}
              placeholder="예: 프론트엔드, 기획, 팀워크"
            />
          </div>
        );
      case 3:
        return (
          <div>
            <h4>3단계: 분석 요소 및 가중치</h4>
            <p>문제를 구성하는 핵심 요소를 나누고 가중치를 부여하세요. (현재 합계: <span style={{color: totalWeight === 100 ? 'green' : 'red'}}>{totalWeight}%</span>)</p>
            {formData.step3.map((item, idx) => (
              <div key={item.id} className="dynamic-row">
                <input
                  placeholder="요소 이름 (예: 시간부족)"
                  value={item.name}
                  onChange={(e) => handleItemChange("step3", item.id, "name", e.target.value)}
                />
                <input
                  type="number"
                  placeholder="%"
                  value={item.weight}
                  onChange={(e) => handleItemChange("step3", item.id, "weight", e.target.value)}
                  style={{width: "60px"}}
                />
                {idx > 0 && <button onClick={() => removeItem("step3", item.id)}>-</button>}
              </div>
            ))}
            <button onClick={() => addItem("step3")} className="btn-add">+ 요소 추가</button>
          </div>
        );
      case 4:
        return (
          <div>
            <h4>4단계: 요소별 상세 분석</h4>
            <p>앞서 정의한 각 요소에 대해 구체적으로 적어주세요.</p>
            {formData.step3.map((parent) => (
              <div key={parent.id} className="detail-box">
                <label>📌 {parent.name || "이름 없는 요소"} ({parent.weight}%)</label>
                <textarea
                  value={formData.step4[parent.id] || ""}
                  onChange={(e) => handleDetailChange("step4", parent.id, e.target.value)}
                  placeholder={`${parent.name}에 대한 상세 분석...`}
                />
              </div>
            ))}
          </div>
        );
      case 5:
        return (
          <div>
            <h4>5단계: 나의 능력(Resource) 정의</h4>
            <p>이 문제를 해결하기 위해 동원할 수 있는 당신의 능력/스택은?</p>
            {formData.step5.map((item, idx) => (
              <div key={item.id} className="dynamic-row">
                <input
                  placeholder="능력 이름 (예: React, 수학)"
                  value={item.name}
                  onChange={(e) => handleItemChange("step5", item.id, "name", e.target.value)}
                />
                {idx > 0 && <button onClick={() => removeItem("step5", item.id)}>-</button>}
              </div>
            ))}
            <button onClick={() => addItem("step5")} className="btn-add">+ 능력 추가</button>
          </div>
        );
      case 6:
        return (
          <div>
            <h4>6단계: 능력 상세 기술</h4>
            <p>각 능력을 이 문제에 어떻게 활용할 수 있을지 구체화하세요.</p>
            {formData.step5.map((parent) => (
              <div key={parent.id} className="detail-box">
                <label>🛠 {parent.name || "이름 없는 능력"}</label>
                <textarea
                  value={formData.step6[parent.id] || ""}
                  onChange={(e) => handleDetailChange("step6", parent.id, e.target.value)}
                  placeholder={`${parent.name} 활용 방안...`}
                />
              </div>
            ))}
          </div>
        );
      case 7:
        return (
          <div>
            <h4>7단계: 최종 해결책 도출</h4>
            <p>분석한 문제 요소에 당신의 능력을 대입하여 해결 방법을 서술하세요.</p>
            <div className="summary-box">
                <small>💡 팁: [{formData.step3.map(i=>i.name).join(", ")}] 문제를 [{formData.step5.map(i=>i.name).join(", ")}] 능력으로 해결</small>
            </div>
            <textarea
              className="solution-area"
              value={formData.step7}
              onChange={(e) => handleTextChange(e, "step7")}
              placeholder="최종 전략을 서술하세요..."
            />
          </div>
        );
      default:
        return <div>완료</div>;
    }
  };

  return (
    <div className="beginner-container">
      {/* 왼쪽: 입력 폼 (Wizard) */}
      <div className="wizard-panel">
        {renderStep()}
        
        <div className="nav-buttons">
          <button disabled={step === 1} onClick={() => setStep(step - 1)}>이전</button>
          {step < 7 ? (
             <button onClick={() => setStep(step + 1)}>다음</button>
          ) : (
             <button className="btn-save" onClick={()=>alert("저장 로직 호출!")}>완료 및 저장</button>
          )}
        </div>
      </div>

      {/* 오른쪽: 실시간 시각화 */}
      <div className="visual-panel">
        <div className="visual-header">Live Thinking Structure</div>
        <div ref={mermaidRef} className="mermaid"></div>
      </div>

      {/* 간단한 스타일 (CSS 파일로 빼도 됨) */}
      <style>{`
        .beginner-container { display: flex; height: 100vh; }
        .wizard-panel { flex: 1; padding: 40px; border-right: 1px solid #ddd; display: flex; flex-direction: column; }
        .visual-panel { flex: 1; background: #f9f9f9; padding: 20px; display: flex; flex-direction: column; }
        .form-input { width: 100%; padding: 10px; margin-top: 10px; font-size: 16px; }
        .dynamic-row { display: flex; gap: 10px; margin-bottom: 10px; }
        .detail-box { margin-bottom: 20px; }
        .detail-box label { display: block; font-weight: bold; margin-bottom: 5px; }
        .detail-box textarea, .solution-area { width: 100%; height: 80px; padding: 10px; }
        .solution-area { height: 200px; }
        .nav-buttons { margin-top: auto; display: flex; justify-content: space-between; padding-top: 20px; }
        .nav-buttons button { padding: 10px 20px; cursor: pointer; }
        .btn-add { background: #eee; border: none; padding: 5px 10px; cursor: pointer; }
        .btn-save { background: #4caf50; color: white; border: none; }
        .mermaid { flex: 1; display: flex; justify-content: center; align-items: start; }
      `}</style>
    </div>
  );
};

export default BeginnerMode;