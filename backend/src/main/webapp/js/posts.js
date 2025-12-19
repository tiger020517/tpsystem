function closeAllMenus() {
    // 카드 메뉴 닫기
    document.querySelectorAll(".menu-dropdown").forEach(d => {
        d.style.display = "none";
    });

    // Create 메뉴 닫기
    const createMenu = document.getElementById("createMenu");
    if (createMenu) {
        createMenu.style.display = "none";
    }
}

function toggleCreateMenu() {
    const menu = document.getElementById("createMenu");
    const isClosed = menu.style.display === "none" || menu.style.display === "";

    // 일단 모든 메뉴 다 끄기 (카드 메뉴 포함)
    closeAllMenus();

    // 닫혀있었다면 열기
    if (isClosed) {
        menu.style.display = "block";
    }
}

function toggleCardMenu(btn) {
    const dropdown = btn.parentElement.querySelector(".menu-dropdown");
    const isClosed = dropdown.style.display === "none" || dropdown.style.display === "";

    // 일단 켜져있는 모든 메뉴를 다 닫기 (다른 카드 메뉴들)
    closeAllMenus();

    // 지금 누른 것만 열기 (원래 닫혀있었다면)
    if (isClosed) {
        dropdown.style.display = "block";
    }
}

// 바깥 클릭하면 모든 메뉴 닫기
document.addEventListener("click", () => {
    document.querySelectorAll(".menu-dropdown").forEach(d => d.style.display = "none");
    const createMenu = document.getElementById("createMenu");
    if (createMenu) createMenu.style.display = "none";
});

// 카드 상단 컬러: id 기반으로 고정(리로드해도 같은 색)
(function applyCardColors() {
    const colors = ["#6FA8FF", "#B197FC", "#f8b195", "#f67280", "#6c5b7b", "#355c7d"];
    document.querySelectorAll(".card-color").forEach(el => {
        const seed = parseInt(el.dataset.seed || "0", 10);
        const idx = Math.abs(seed) % colors.length;
        el.style.background = `linear-gradient(90deg, ${colors[idx]}, #eef4ff)`;
    });
})();
