/* Hina Design Language visual review — small, dependency-free interactions. */
(() => {
  "use strict";

  const TOKEN_HEX = {
    light: {
      canvas: "#F4F5F2", surface: "#FFFFFF", ink: "#101317", muted: "#5C6470", accent: "#2E54D9",
      accentHover: "#2445BC", accentWash: "#E9EDFB", success: "#1D7A52", warning: "#8A5000",
      danger: "#C43225", focus: "#2E54D9"
    },
    dark: {
      canvas: "#0E1013", surface: "#15181C", ink: "#F1F3F5", muted: "#9BA4AF", accent: "#7FA3FF",
      accentHover: "#9DBBFF", accentWash: "#1A2740", success: "#7AD3A4", warning: "#F0C16D",
      danger: "#FF9E93", focus: "#7FA3FF"
    },
    contrast: {
      canvas: "#050505", surface: "#111214", ink: "#FFFFFF", muted: "#D9DEE5", accent: "#8FC1FF",
      accentHover: "#B7D5FF", accentWash: "#12243E", success: "#86EBB8", warning: "#FFD166",
      danger: "#FFA69C", focus: "#FFE04A"
    }
  };

  const root = document.documentElement;
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-option]"));

  function setTheme(theme) {
    if (!TOKEN_HEX[theme]) return;
    root.dataset.theme = theme;
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeOption === theme));
    });
    document.querySelectorAll("[data-hex-for]").forEach((label) => {
      const value = TOKEN_HEX[theme][label.dataset.hexFor];
      if (value) label.textContent = value;
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", TOKEN_HEX[theme].canvas);
  }

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => setTheme(button.dataset.themeOption));
  });
  setTheme("light");

  /* Segmented controls (phones, dialog, specimens) */
  document.querySelectorAll(".segmented:not(.theme-switch)").forEach((group) => {
    const buttons = Array.from(group.querySelectorAll(".segmented__btn"));
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      });
    });
  });

  /* Desktop mock project filter tabs */
  const filterTabs = Array.from(document.querySelectorAll(".ws-tabs .tab"));
  const projectRows = Array.from(document.querySelectorAll(".projects tbody tr"));
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      const filter = tab.dataset.filter;
      projectRows.forEach((row) => {
        const group = row.dataset.group;
        const visible =
          filter === "all" ||
          (filter === "active" && (group === "active" || group === "review")) ||
          (filter === "archived" && group === "archived");
        row.classList.toggle("is-hidden", !visible);
      });
    });
  });

  /* Specimen tabs */
  document.querySelectorAll(".js-tabs").forEach((group) => {
    const tabs = Array.from(group.querySelectorAll(".tab"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
      });
    });
  });

  /* Zoom slider readout */
  const zoom = document.getElementById("demo-zoom");
  const zoomOut = document.getElementById("demo-zoom-out");
  if (zoom && zoomOut) {
    const updateZoom = () => { zoomOut.textContent = `${zoom.value}%`; };
    zoom.addEventListener("input", updateZoom);
    updateZoom();
  }

  /* Toast */
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toast-text");
  let toastTimer = 0;
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("is-visible");
    toast.setAttribute("aria-hidden", "false");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      toast.setAttribute("aria-hidden", "true");
    }, 3000);
  }

  /* Dialog */
  const dialog = document.getElementById("demo-dialog");
  if (dialog) {
    document.querySelectorAll("[data-open-dialog]").forEach((button) => {
      button.addEventListener("click", () => {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      });
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close("cancel");
    });
    dialog.addEventListener("close", () => {
      if (dialog.returnValue === "confirm") {
        const nameInput = dialog.querySelector("#dialog-name");
        const name = (nameInput && nameInput.value.trim()) || "未命名项目";
        showToast(`已创建项目「${name}」（演示）`);
      }
    });
  }

  /* Banner dismiss */
  const banner = document.querySelector(".banner");
  if (banner) {
    const dismiss = banner.querySelector(".icon-btn");
    if (dismiss) dismiss.addEventListener("click", () => banner.classList.add("is-hidden"));
  }

  /* Motion specimen */
  const motionButton = document.getElementById("play-motion");
  const motionStatus = document.getElementById("motion-status");
  if (motionButton) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionButton.addEventListener("click", () => {
      document.querySelectorAll(".motion-piece").forEach((piece) => {
        const track = piece.parentElement;
        const travel = Math.max(0, track.clientWidth - piece.offsetWidth - 8);
        const duration = reducedMotion.matches ? 1 : Number(piece.dataset.duration || 160);
        piece.getAnimations().forEach((animation) => animation.cancel());
        piece.animate(
          [{ transform: "translateX(0)" }, { transform: `translateX(${travel}px)` }],
          { duration, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "forwards" }
        );
      });
      if (motionStatus) motionStatus.textContent = "动效已播放";
    });
  }
})();
