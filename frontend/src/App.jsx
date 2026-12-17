import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import JSZip from "jszip";

// पूर्ण अॅपचा लूक बदलण्यासाठी ५ UI थीम्स
const UI_THEMES = {
  indigo: {
    name: "Midnight Indigo",
    dot: "#6366f1",
    bg: "#090e1a",
    panel: "rgba(30, 41, 59, 0.88)",
    subPanel: "#0f172a",
    border: "rgba(99, 102, 241, 0.34)",
    text: "#f8fafc",
    muted: "#94a3b8",
    accent: "#4f46e5",
    accentGlow: "rgba(99, 102, 241, 0.22)",
    titleGrad: "linear-gradient(90deg, #818cf8, #38bdf8, #c084fc)",
  },
  cyber: {
    name: "Cyberpunk Neon",
    dot: "#ec4899",
    bg: "#090414",
    panel: "rgba(26, 13, 46, 0.9)",
    subPanel: "#120724",
    border: "rgba(236, 72, 153, 0.36)",
    text: "#fdf4ff",
    muted: "#c084fc",
    accent: "#db2777",
    accentGlow: "rgba(236, 72, 153, 0.24)",
    titleGrad: "linear-gradient(90deg, #f472b6, #22d3ee, #a855f7)",
  },
  emerald: {
    name: "Emerald Matrix",
    dot: "#10b981",
    bg: "#04120e",
    panel: "rgba(11, 36, 29, 0.9)",
    subPanel: "#061a14",
    border: "rgba(16, 185, 129, 0.34)",
    text: "#ecfdf5",
    muted: "#6ee7b7",
    accent: "#059669",
    accentGlow: "rgba(16, 185, 129, 0.22)",
    titleGrad: "linear-gradient(90deg, #34d399, #2dd4bf, #a3e635)",
  },
  sunset: {
    name: "Sunset Amber",
    dot: "#f59e0b",
    bg: "#140b07",
    panel: "rgba(38, 22, 14, 0.9)",
    subPanel: "#1c100a",
    border: "rgba(245, 158, 11, 0.35)",
    text: "#fffbeb",
    muted: "#fcd34d",
    accent: "#d97706",
    accentGlow: "rgba(245, 158, 11, 0.22)",
    titleGrad: "linear-gradient(90deg, #fbbf24, #fb7185, #f97316)",
  },
  light: {
    name: "Frost Light",
    dot: "#2563eb",
    bg: "#eef2f6",
    panel: "rgba(255, 255, 255, 0.95)",
    subPanel: "#f8fafc",
    border: "rgba(148, 163, 184, 0.5)",
    text: "#0f172a",
    muted: "#475569",
    accent: "#2563eb",
    accentGlow: "rgba(37, 99, 235, 0.14)",
    titleGrad: "linear-gradient(90deg, #1d4ed8, #0284c7, #7c3aed)",
  },
};

const WEBSITE_TYPES = [
  "Simple / Static Website",
  "Dynamic / Interactive Web App",
  "Landing Page / SaaS",
  "Portfolio / Personal Brand",
  "E-Commerce / Online Store",
  "Dashboard / Admin Panel",
  "Blog / Content Portal",
];

const QUICK_THEMES = [
  "Modern Dark SaaS",
  "Minimalist Portfolio",
  "Cozy Coffee Shop",
  "Tech Startup Landing",
  "College Event Portal",
];

const COLOR_SWATCHES = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#e11d48", "#8b5cf6"];

const SHAPE_ITEMS = [
  { id: "rect", label: "Rectangle", icon: "▭", w: 260, h: 150 },
  { id: "circle", label: "Circle", icon: "◯", w: 180, h: 180 },
  { id: "star", label: "Star Shape", icon: "★", w: 260, h: 250 },
  { id: "line", label: "Straight Line", icon: "―", w: 320, h: 24 },
  { id: "arrow", label: "Arrow", icon: "→", w: 260, h: 40 },
  { id: "card", label: "Image Card", icon: "🖼", w: 240, h: 190 },
  { id: "block_nav", label: "Navbar Block", icon: "☰", w: 860, h: 85 },
  { id: "block_hero", label: "Hero Block", icon: "✦", w: 860, h: 260 },
  { id: "block_login", label: "Login Card", icon: "🔐", w: 340, h: 300 },
  { id: "block_footer", label: "Footer Block", icon: "▁", w: 860, h: 90 },
];

const STORAGE_KEY = "sketch_to_website_history_v2";

const MinimizeWinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const MaximizeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" />
  </svg>
);

const RestoreIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="7" y="7" width="13" height="13" rx="2" />
    <path d="M4 15V6a2 2 0 0 1 2-2h9" />
  </svg>
);

const CloseWinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

function drawShapeOnContext(ctx, s) {
  ctx.save();
  ctx.strokeStyle = "#0f172a";
  ctx.fillStyle = "#0f172a";
  ctx.lineWidth = 4;

  const { type, x, y, w, h, label } = s;

  if (type === "rect") {
    ctx.strokeRect(x, y, w, h);
    if (label) {
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(label, x + 14, y + 34);
    }
  } else if (type === "circle") {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
    ctx.stroke();
    if (label) {
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(label, x + w * 0.25, y + h * 0.54);
    }
  } else if (type === "star") {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const outerR = Math.min(w, h) / 2;
    const innerR = outerR * 0.45;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    if (label) {
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(label, cx - 45, cy + 6);
    }
  } else if (type === "line") {
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
  } else if (type === "arrow") {
    const midY = y + h / 2;
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x + w, midY);
    ctx.lineTo(x + w - 22, midY - 14);
    ctx.moveTo(x + w, midY);
    ctx.lineTo(x + w - 22, midY + 14);
    ctx.stroke();
  } else if (type === "card") {
    ctx.strokeRect(x, y, w, h);
    ctx.strokeRect(x + 14, y + 14, w - 28, h * 0.52);
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 14);
    ctx.lineTo(x + w - 14, y + 14 + h * 0.52);
    ctx.moveTo(x + w - 14, y + 14);
    ctx.lineTo(x + 14, y + 14 + h * 0.52);
    ctx.stroke();
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText(label || "Card Title", x + 16, y + h * 0.84);
  } else if (type === "block_nav") {
    ctx.strokeRect(x, y, w, h);
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("LOGO", x + 24, y + h * 0.62);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Home    Features    Pricing    [ Sign In ]", x + w - 410, y + h * 0.62);
  } else if (type === "block_hero") {
    ctx.strokeRect(x, y, w, h);
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText("HERO HEADLINE TITLE", x + 36, y + 68);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Subtitle description goes here...", x + 36, y + 112);
    ctx.strokeRect(x + 36, y + 145, 190, 52);
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText("Get Started", x + 64, y + 178);
  } else if (type === "block_login") {
    ctx.strokeRect(x, y, w, h);
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("LOGIN FORM", x + 24, y + 42);
    ctx.strokeRect(x + 24, y + 66, w - 48, 46);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Email input", x + 36, y + 95);
    ctx.strokeRect(x + 24, y + 130, w - 48, 46);
    ctx.fillText("Password input", x + 36, y + 159);
    ctx.strokeRect(x + 24, y + 198, w - 48, 52);
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText("Submit Button", x + 78, y + 231);
  } else if (type === "block_footer") {
    ctx.strokeRect(x, y, w, h);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("© 2026 Brand Footer  |  Privacy  |  Contact", x + 30, y + h * 0.62);
  }

  ctx.restore();
}

export default function App() {
  const [uiThemeKey, setUiThemeKey] = useState("indigo");
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const t = UI_THEMES[uiThemeKey];

  const [inputMode, setInputMode] = useState("draw");
  const [file, setFile] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [themeNote, setThemeNote] = useState("Modern Dark SaaS");
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [websiteType, setWebsiteType] = useState("Dynamic / Interactive Web App");
  const [fidelityMode, setFidelityMode] = useState("pro");
  const [withDb, setWithDb] = useState(false);

  const [generatedHtml, setGeneratedHtml] = useState("");
  const [previewSrcDoc, setPreviewSrcDoc] = useState("");
  const [generatedDbCode, setGeneratedDbCode] = useState("");
  const [codeFormat, setCodeFormat] = useState("html");
  const [formatCache, setFormatCache] = useState({});
  const [convertingFormat, setConvertingFormat] = useState(false);

  const [savedProjects, setSavedProjects] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [editPrompt, setEditPrompt] = useState("");
  const [refining, setRefining] = useState(false);

  // Visual Preview Editor स्टेट्स (Desktop व Mobile साठी स्वतंत्र Drag-Move सह)
  const [visualEditMode, setVisualEditMode] = useState(false);
  const [visualToolMode, setVisualToolMode] = useState("edit"); // "edit" | "move"
  const [selectedElInfo, setSelectedElInfo] = useState(null);
  const [canUndoVisual, setCanUndoVisual] = useState(false);
  const iframeRef = useRef(null);

  const [activeTab, setActiveTab] = useState("preview");
  const [deviceView, setDeviceView] = useState("desktop");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isMobileScreen, setIsMobileScreen] = useState(window.innerWidth <= 850);

  // Floating Movable Canvas Window स्टेट्स
  const [winState, setWinState] = useState("normal");
  const [winPos, setWinPos] = useState({ x: 24, y: 120 });
  const [isWinMoved, setIsWinMoved] = useState(false);
  const [isDraggingWin, setIsDraggingWin] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  const canvasRef = useRef(null);
  const previewSectionRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pen");
  const [brushSize, setBrushSize] = useState(4);
  const [showShapesBox, setShowShapesBox] = useState(false);
  const [placedShapes, setPlacedShapes] = useState([]);
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [shapeDragAction, setShapeDragAction] = useState(null);
  const [freehandSnapshots, setFreehandSnapshots] = useState([]);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

  const effectiveDeviceView = isMobileScreen ? "mobile" : deviceView;

  const applyNewHtmlToWorkspace = (newHtml) => {
    setGeneratedHtml(newHtml);
    setPreviewSrcDoc(newHtml);
    setCanUndoVisual(false);
  };

  useEffect(() => {
    const handleResize = () => setIsMobileScreen(window.innerWidth <= 850);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const redrawFullCanvas = (baseSnap, shapesList, activeId) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (baseSnap) {
      ctx.putImageData(baseSnap, 0, 0);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    shapesList.forEach((s) => {
      drawShapeOnContext(ctx, s);
      if (s.id === activeId) {
        ctx.save();
        ctx.strokeStyle = "#4f46e5";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
        ctx.setLineDash([]);
        ctx.fillStyle = "#4f46e5";
        ctx.fillRect(s.x + s.w - 4, s.y + s.h - 4, 16, 16);
        ctx.restore();
      }
    });
  };

  useEffect(() => {
    if (inputMode === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (freehandSnapshots.length === 0) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const initialSnap = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setFreehandSnapshots([initialSnap]);
      } else {
        redrawFullCanvas(freehandSnapshots[freehandSnapshots.length - 1], placedShapes, selectedShapeId);
      }
    }
  }, [inputMode, placedShapes, selectedShapeId, winState]);

  useEffect(() => {
    if (!isDraggingWin) return;
    const handleWinMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const nextX = Math.max(0, Math.min(window.innerWidth - 260, clientX - dragOffsetRef.current.x));
      const nextY = Math.max(52, Math.min(window.innerHeight - 120, clientY - dragOffsetRef.current.y));
      setWinPos({ x: nextX, y: nextY });
      setIsWinMoved(true);
    };
    const handleWinUp = () => setIsDraggingWin(false);

    window.addEventListener("mousemove", handleWinMove);
    window.addEventListener("mouseup", handleWinUp);
    window.addEventListener("touchmove", handleWinMove);
    window.addEventListener("touchend", handleWinUp);
    return () => {
      window.removeEventListener("mousemove", handleWinMove);
      window.removeEventListener("mouseup", handleWinUp);
      window.removeEventListener("touchmove", handleWinMove);
      window.removeEventListener("touchend", handleWinUp);
    };
  }, [isDraggingWin]);

  const startDraggingWindow = (e) => {
    if (winState !== "normal" || isMobileScreen) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragOffsetRef.current = { x: clientX - winPos.x, y: clientY - winPos.y };
    setIsDraggingWin(true);
  };

  const resetDockWindow = () => {
    setWinState("normal");
    setWinPos({ x: 24, y: 120 });
    setIsWinMoved(false);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (winState === "maximized") setWinState("normal");
        setIsPreviewMaximized(false);
        setShowShapesBox(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [winState]);

  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let item of items) {
        if (item.type.startsWith("image/")) {
          const pastedFile = item.getAsFile();
          setInputMode("upload");
          setFile(pastedFile);
          setPreviewImg(URL.createObjectURL(pastedFile));
          showToast("Image pasted from clipboard!");
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  useEffect(() => {
    const handleIframeMsg = (e) => {
      if (!e.data) return;
      if (e.data.type === "VISUAL_EL_SELECTED") {
        setSelectedElInfo(e.data.payload);
      } else if (e.data.type === "VISUAL_EL_CLEARED") {
        setSelectedElInfo(null);
      } else if (e.data.type === "VISUAL_UNDO_STATE") {
        setCanUndoVisual(Boolean(e.data.canUndo));
      } else if (e.data.type === "VISUAL_HTML_SYNC") {
        setGeneratedHtml(e.data.html);
        setFormatCache((prev) => ({ ...prev, html: e.data.html }));
      } else if (e.data.type === "IFRAME_ESCAPE_PRESSED") {
        setIsPreviewMaximized(false);
      }
    };
    window.addEventListener("message", handleIframeMsg);
    return () => window.removeEventListener("message", handleIframeMsg);
  }, []);

  const syncVisualModeToIframe = () => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      {
        type: "TOGGLE_VISUAL_EDIT",
        enabled: visualEditMode,
        subMode: visualToolMode,
        viewport: effectiveDeviceView, // "desktop" किंवा "mobile"
      },
      "*"
    );
  };

  useEffect(() => {
    syncVisualModeToIframe();
    if (!visualEditMode) {
      setSelectedElInfo(null);
      setVisualToolMode("edit");
    }
  }, [visualEditMode, visualToolMode, effectiveDeviceView, activeTab, isPreviewMaximized]);

  const sendVisualStyleCommand = (prop, value) => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage({ type: "UPDATE_SELECTED_EL", prop, value }, "*");
    if (!["delete", "selectParent", "undo", "duplicate", "resetPos"].includes(prop)) {
      setSelectedElInfo((prev) => (prev ? { ...prev, [prop]: value } : null));
    }
  };

  const getPreviewDocWithVisualBridge = (rawHtml) => {
    if (!rawHtml) return "";
    const responsiveCss = `
    <style id="ve-responsive-pos">
      @media (min-width: 768px) {
        [data-ve-moved] {
          left: var(--ve-dx, 0px) !important;
          top: var(--ve-dy, 0px) !important;
        }
      }
      @media (max-width: 767px) {
        [data-ve-moved] {
          left: var(--ve-mx, 0px) !important;
          top: var(--ve-my, 0px) !important;
        }
      }
    </style>`;

    const bridgeScript = `
    <script id="ve-bridge-script">
      (function() {
        let editEnabled = false;
        let subMode = 'edit';
        let activeViewport = 'desktop'; // 'desktop' | 'mobile'
        let activeEl = null;
        let undoStack = [];
        let draggingEl = null;
        let dragStartMouse = { x: 0, y: 0 };
        let dragStartPos = { left: 0, top: 0 };

        function pushUndoSnapshot() {
          undoStack.push(document.body.innerHTML);
          if (undoStack.length > 15) undoStack.shift();
          window.parent.postMessage({ type: 'VISUAL_UNDO_STATE', canUndo: undoStack.length > 0 }, '*');
        }

        function syncCleanHtml() {
          const clone = document.documentElement.cloneNode(true);
          clone.querySelectorAll('[data-ve-selected]').forEach(el => {
            el.removeAttribute('data-ve-selected');
            el.removeAttribute('contenteditable');
            el.style.outline = '';
            el.style.cursor = '';
          });
          const bridge = clone.querySelector('#ve-bridge-script');
          if (bridge) bridge.remove();
          window.parent.postMessage({ type: 'VISUAL_HTML_SYNC', html: '<!DOCTYPE html>\\n' + clone.outerHTML }, '*');
        }

        function selectElement(el) {
          if (!el || el === document.body || el === document.documentElement) return;
          if (activeEl && activeEl !== el) {
            activeEl.style.outline = '';
            activeEl.style.cursor = '';
            activeEl.removeAttribute('contenteditable');
            activeEl.removeAttribute('data-ve-selected');
          }
          activeEl = el;
          activeEl.setAttribute('data-ve-selected', 'true');
          activeEl.style.outline = subMode === 'move' ? '2px solid #0ea5e9' : '2px dashed #ef4444';
          activeEl.style.cursor = subMode === 'move' ? 'grab' : '';

          const isLeafText = subMode === 'edit' && activeEl.children.length === 0 && activeEl.tagName !== 'IMG';
          if (isLeafText) {
            activeEl.setAttribute('contenteditable', 'true');
            activeEl.focus();
            activeEl.oninput = function() {
              syncCleanHtml();
            };
          } else {
            activeEl.removeAttribute('contenteditable');
          }

          const comp = window.getComputedStyle(activeEl);
          window.parent.postMessage({
            type: 'VISUAL_EL_SELECTED',
            payload: {
              tag: activeEl.tagName,
              hasChildren: activeEl.children.length > 0,
              text: isLeafText ? (activeEl.innerText || '') : '',
              fontSize: parseInt(comp.fontSize) || 16,
              borderRadius: parseInt(comp.borderRadius) || 0,
              color: '#ffffff',
              bgColor: '#4f46e5',
              src: activeEl.tagName === 'IMG' ? activeEl.src : ''
            }
          }, '*');
        }

        function removeActiveElement() {
          if (!activeEl || activeEl === document.body || activeEl === document.documentElement) return;
          pushUndoSnapshot();
          activeEl.remove();
          activeEl = null;
          window.parent.postMessage({ type: 'VISUAL_EL_CLEARED' }, '*');
          syncCleanHtml();
        }

        // Desktop आणि Mobile साठी स्वतंत्र CSS Variables मध्ये पोझिशन साठवणे
        function startElDrag(clientX, clientY, target) {
          if (!editEnabled || subMode !== 'move') return;
          if (!target || target === document.body || target === document.documentElement) return;
          selectElement(target);
          pushUndoSnapshot();
          draggingEl = activeEl;
          draggingEl.setAttribute('data-ve-moved', 'true');
          if (window.getComputedStyle(draggingEl).position === 'static') {
            draggingEl.style.position = 'relative';
          }
          const xVar = activeViewport === 'mobile' ? '--ve-mx' : '--ve-dx';
          const yVar = activeViewport === 'mobile' ? '--ve-my' : '--ve-dy';
          dragStartMouse = { x: clientX, y: clientY };
          dragStartPos = {
            left: parseFloat(draggingEl.style.getPropertyValue(xVar)) || 0,
            top: parseFloat(draggingEl.style.getPropertyValue(yVar)) || 0
          };
          draggingEl.style.cursor = 'grabbing';
        }

        function moveElDrag(clientX, clientY) {
          if (!draggingEl) return;
          const dx = clientX - dragStartMouse.x;
          const dy = clientY - dragStartMouse.y;
          const xVar = activeViewport === 'mobile' ? '--ve-mx' : '--ve-dx';
          const yVar = activeViewport === 'mobile' ? '--ve-my' : '--ve-dy';
          draggingEl.style.setProperty(xVar, (dragStartPos.left + dx) + 'px');
          draggingEl.style.setProperty(yVar, (dragStartPos.top + dy) + 'px');
        }

        function stopElDrag() {
          if (!draggingEl) return;
          draggingEl.style.cursor = 'grab';
          draggingEl = null;
          syncCleanHtml();
        }

        document.addEventListener('mousedown', function(e) {
          if (editEnabled && subMode === 'move') {
            e.preventDefault();
            startElDrag(e.clientX, e.clientY, e.target);
          }
        }, true);

        document.addEventListener('mousemove', function(e) {
          if (draggingEl) {
            e.preventDefault();
            moveElDrag(e.clientX, e.clientY);
          }
        }, true);

        document.addEventListener('mouseup', stopElDrag, true);

        document.addEventListener('touchstart', function(e) {
          if (editEnabled && subMode === 'move' && e.touches[0]) {
            startElDrag(e.touches[0].clientX, e.touches[0].clientY, e.target);
          }
        }, { passive: false });

        document.addEventListener('touchmove', function(e) {
          if (draggingEl && e.touches[0]) {
            e.preventDefault();
            moveElDrag(e.touches[0].clientX, e.touches[0].clientY);
          }
        }, { passive: false });

        document.addEventListener('touchend', stopElDrag, true);

        document.addEventListener('keydown', function(e) {
          if (e.key === 'Escape') {
            window.parent.postMessage({ type: 'IFRAME_ESCAPE_PRESSED' }, '*');
          }
          if (editEnabled && activeEl && (e.key === 'Delete' || e.key === 'Backspace')) {
            const isEditingText = activeEl.getAttribute('contenteditable') === 'true';
            if (!isEditingText) {
              e.preventDefault();
              removeActiveElement();
            }
          }
        });

        window.addEventListener('message', function(e) {
          if (!e.data) return;
          if (e.data.type === 'TOGGLE_VISUAL_EDIT') {
            editEnabled = Boolean(e.data.enabled);
            subMode = e.data.subMode || 'edit';
            activeViewport = e.data.viewport || 'desktop';
            if (!editEnabled && activeEl) {
              activeEl.style.outline = '';
              activeEl.style.cursor = '';
              activeEl.removeAttribute('contenteditable');
              activeEl.removeAttribute('data-ve-selected');
              activeEl = null;
            } else if (editEnabled && activeEl) {
              selectElement(activeEl);
            }
          }
          if (e.data.type === 'UPDATE_SELECTED_EL') {
            const { prop, value } = e.data;
            if (prop === 'undo' && undoStack.length > 0) {
              document.body.innerHTML = undoStack.pop();
              activeEl = null;
              window.parent.postMessage({ type: 'VISUAL_EL_CLEARED' }, '*');
              window.parent.postMessage({ type: 'VISUAL_UNDO_STATE', canUndo: undoStack.length > 0 }, '*');
              syncCleanHtml();
              return;
            }
            if (!activeEl) return;
            if (prop === 'delete') {
              removeActiveElement();
              return;
            }
            if (prop === 'selectParent' && activeEl.parentElement && activeEl.parentElement !== document.body) {
              selectElement(activeEl.parentElement);
              return;
            }
            if (prop === 'duplicate' && activeEl.parentElement) {
              pushUndoSnapshot();
              const copy = activeEl.cloneNode(true);
              copy.removeAttribute('data-ve-selected');
              copy.style.outline = '';
              activeEl.parentElement.insertBefore(copy, activeEl.nextSibling);
              selectElement(copy);
              syncCleanHtml();
              return;
            }
            if (prop === 'resetPos') {
              pushUndoSnapshot();
              const xVar = activeViewport === 'mobile' ? '--ve-mx' : '--ve-dx';
              const yVar = activeViewport === 'mobile' ? '--ve-my' : '--ve-dy';
              activeEl.style.removeProperty(xVar);
              activeEl.style.removeProperty(yVar);
              syncCleanHtml();
              return;
            }
            pushUndoSnapshot();
            if (prop === 'text') activeEl.innerText = value;
            if (prop === 'fontSize') activeEl.style.fontSize = value + 'px';
            if (prop === 'borderRadius') activeEl.style.borderRadius = value + 'px';
            if (prop === 'color') activeEl.style.color = value;
            if (prop === 'bgColor') activeEl.style.backgroundColor = value;
            if (prop === 'src' && activeEl.tagName === 'IMG') activeEl.src = value;
            syncCleanHtml();
          }
        });

        document.addEventListener('click', function(e) {
          if (!editEnabled) return;
          e.preventDefault();
          e.stopPropagation();
          selectElement(e.target);
        }, true);
      })();
    </script>`;

    let doc = rawHtml;
    if (!doc.includes('id="ve-responsive-pos"')) {
      doc = doc.includes("</head>")
        ? doc.replace("</head>", responsiveCss + "</head>")
        : responsiveCss + doc;
    }
    return doc.includes("</body>")
      ? doc.replace("</body>", bridgeScript + "</body>")
      : doc + bridgeScript;
  };

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  const saveProjectToHistory = (htmlCode, dbCode, titleText) => {
    const newItem = {
      id: Date.now(),
      title: titleText || "Untitled Website",
      html: htmlCode,
      dbCode: dbCode || "",
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setSavedProjects((prev) => {
      const updated = [newItem, ...prev].slice(0, 5);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 2)));
        } catch (err) {
          console.warn("Storage limit reached:", err);
        }
      }
      return updated;
    });
  };

  const deleteProjectFromHistory = (id, e) => {
    e.stopPropagation();
    setSavedProjects((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    showToast("Project removed from history.");
  };

  const clearAllHistory = () => {
    setSavedProjects([]);
    localStorage.removeItem(STORAGE_KEY);
    showToast("All saved history cleared.");
  };

  const handleNewProject = () => {
    applyNewHtmlToWorkspace("");
    setGeneratedDbCode("");
    setFormatCache({});
    setCodeFormat("html");
    setFile(null);
    setPreviewImg(null);
    setEditPrompt("");
    setVisualEditMode(false);
    setSelectedElInfo(null);
    setInputMode("draw");
    resetDockWindow();
    setTimeout(() => clearCanvas(), 50);
    showToast("Started a fresh project workspace!");
  };

  const handleOptimizeSeo = () => {
    if (!generatedHtml) return;
    let optimized = generatedHtml;
    if (!optimized.includes('name="viewport"')) {
      optimized = optimized.replace(
        "<head>",
        '<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />'
      );
    }
    if (!optimized.includes('name="description"')) {
      optimized = optimized.replace(
        "<head>",
        `<head>\n  <meta name="description" content="${themeNote} - ${websiteType} built with clean responsive architecture." />`
      );
    }
    optimized = optimized.replace(/<img(?![^>]*alt=)[^>]*>/gi, (match) =>
      match.replace("<img", `<img alt="${themeNote} visual"`)
    );
    applyNewHtmlToWorkspace(optimized);
    setFormatCache((prev) => ({ ...prev, html: optimized }));
    showToast("SEO meta tags, mobile viewport & image alt attributes optimized!");
  };

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handleAddShape = (item) => {
    const newShape = {
      id: Date.now(),
      type: item.id,
      x: 160 + (placedShapes.length % 4) * 35,
      y: 120 + (placedShapes.length % 5) * 45,
      w: item.w,
      h: item.h,
      label: item.id === "rect" || item.id === "star" || item.id === "circle" ? "" : item.label,
    };
    setPlacedShapes((prev) => [...prev, newShape]);
    setSelectedShapeId(newShape.id);
    setTool("select");
    setShowShapesBox(false);
    showToast(`Added ${item.label} — drag to move or use corner handle to resize!`);
  };

  const startDrawing = (e) => {
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    for (let i = placedShapes.length - 1; i >= 0; i--) {
      const s = placedShapes[i];
      if (x >= s.x + s.w - 18 && x <= s.x + s.w + 24 && y >= s.y + s.h - 18 && y <= s.y + s.h + 24) {
        setSelectedShapeId(s.id);
        setShapeDragAction({ mode: "resize", id: s.id, offsetX: x - (s.x + s.w), offsetY: y - (s.y + s.h) });
        return;
      }
      if (tool === "select" && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
        setSelectedShapeId(s.id);
        setShapeDragAction({ mode: "move", id: s.id, offsetX: x - s.x, offsetY: y - s.y });
        return;
      }
    }

    if (tool === "select") {
      setSelectedShapeId(null);
      return;
    }

    if (tool === "text") {
      const label = window.prompt("Enter wireframe label (e.g., Login, Submit, Hero Title):");
      if (label && label.trim()) {
        const hitShape = placedShapes.find(
          (s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h
        );
        if (hitShape) {
          setPlacedShapes((prev) =>
            prev.map((s) => (s.id === hitShape.id ? { ...s, label: label.trim() } : s))
          );
        } else {
          const baseSnap = freehandSnapshots[freehandSnapshots.length - 1];
          if (baseSnap) ctx.putImageData(baseSnap, 0, 0);
          ctx.font = "bold 28px system-ui, sans-serif";
          ctx.fillStyle = "#0f172a";
          ctx.fillText(label.trim(), x, y);
          const nextSnap = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setFreehandSnapshots((prev) => [...prev.slice(-12), nextSnap]);
        }
      }
      return;
    }

    setSelectedShapeId(null);
    const baseSnap = freehandSnapshots[freehandSnapshots.length - 1];
    if (baseSnap) ctx.putImageData(baseSnap, 0, 0);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    const { x, y } = getCoordinates(e);

    if (shapeDragAction) {
      if (e.touches) e.preventDefault();
      setPlacedShapes((prev) =>
        prev.map((s) => {
          if (s.id !== shapeDragAction.id) return s;
          if (shapeDragAction.mode === "move") {
            return { ...s, x: x - shapeDragAction.offsetX, y: y - shapeDragAction.offsetY };
          }
          return {
            ...s,
            w: Math.max(40, x - s.x - shapeDragAction.offsetX),
            h: Math.max(24, y - s.y - shapeDragAction.offsetY),
          };
        })
      );
      return;
    }

    if (!isDrawing) return;
    if (e.touches) e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineWidth = tool === "eraser" ? brushSize * 6 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : "#0f172a";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (shapeDragAction) {
      setShapeDragAction(null);
      return;
    }
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const nextSnap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setFreehandSnapshots((prev) => [...prev.slice(-12), nextSnap]);
    redrawFullCanvas(nextSnap, placedShapes, selectedShapeId);
  };

  const handleUndo = () => {
    if (placedShapes.length > 0 && selectedShapeId) {
      setPlacedShapes((prev) => prev.filter((s) => s.id !== selectedShapeId));
      setSelectedShapeId(null);
      return;
    }
    if (freehandSnapshots.length > 1) {
      const nextList = freehandSnapshots.slice(0, -1);
      setFreehandSnapshots(nextList);
      redrawFullCanvas(nextList[nextList.length - 1], placedShapes, selectedShapeId);
    } else if (placedShapes.length > 0) {
      setPlacedShapes((prev) => prev.slice(0, -1));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cleanSnap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setFreehandSnapshots([cleanSnap]);
    setPlacedShapes([]);
    setSelectedShapeId(null);
  };

  const loadSelectedFile = (selected) => {
    if (selected && selected.type.startsWith("image/")) {
      setFile(selected);
      setPreviewImg(URL.createObjectURL(selected));
    }
  };

  const sendToBackend = async (imageBlob, filename) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", imageBlob, filename);
    formData.append("theme_note", themeNote);
    formData.append("primary_color", primaryColor);
    formData.append("website_type", websiteType);
    formData.append("fidelity_mode", fidelityMode);
    formData.append("with_db", String(withDb));

    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      applyNewHtmlToWorkspace(data.html);
      setGeneratedDbCode(data.db_code || "");
      setCodeFormat("html");
      setFormatCache({
        html: data.html,
        ...(data.db_code ? { db: data.db_code } : {}),
      });
      setActiveTab("preview");
      if (winState === "maximized") setWinState("minimized");
      saveProjectToHistory(data.html, data.db_code || "", themeNote);
      showToast(
        data.mode === "ai_live"
          ? "Website generated & auto-saved to history!"
          : "Smart interactive layout generated!"
      );
      if (isMobileScreen && previewSectionRef.current) {
        setTimeout(() => {
          previewSectionRef.current.scrollIntoView({ behavior: "smooth" });
        }, 200);
      }
    } catch {
      showToast("Unable to connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (inputMode === "upload") {
      if (!file) {
        showToast("Please select or paste a sketch image first!");
        return;
      }
      sendToBackend(file, file.name);
    } else {
      if (!canvasRef.current) {
        showToast("Please open the Drawing Sheet window first!");
        return;
      }
      redrawFullCanvas(freehandSnapshots[freehandSnapshots.length - 1], placedShapes, null);
      canvasRef.current.toBlob((blob) => {
        if (blob) sendToBackend(blob, "drawn_sketch.png");
        redrawFullCanvas(freehandSnapshots[freehandSnapshots.length - 1], placedShapes, selectedShapeId);
      }, "image/png");
    }
  };

  const handleRefine = async () => {
    if (!generatedHtml || !editPrompt.trim()) return;
    setRefining(true);
    const formData = new FormData();
    formData.append("current_html", generatedHtml);
    formData.append("instruction", editPrompt.trim());

    try {
      const res = await fetch(`${API_BASE}/refine`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      applyNewHtmlToWorkspace(data.html);
      setCodeFormat("html");
      setFormatCache((prev) => ({ ...prev, html: data.html }));
      saveProjectToHistory(data.html, generatedDbCode, `${themeNote} (Edited)`);
      setEditPrompt("");
      setActiveTab("preview");
      showToast("Website updated with your changes!");
    } catch {
      showToast("Failed to apply changes.");
    } finally {
      setRefining(false);
    }
  };

  const handleLiveCodeEdit = (newCodeValue) => {
    setFormatCache((prev) => ({ ...prev, [codeFormat]: newCodeValue }));
    if (codeFormat === "html") {
      applyNewHtmlToWorkspace(newCodeValue);
    }
    if (codeFormat === "db") setGeneratedDbCode(newCodeValue);
  };

  const CODE_FORMATS = [
    { id: "html", label: "HTML + Tailwind (Live)", filename: "index.html" },
    { id: "react", label: "React (JSX)", filename: "App.jsx" },
    { id: "vanilla", label: "Pure HTML/CSS/JS", filename: "index_vanilla.html" },
    { id: "php", label: "PHP Template", filename: "index.php" },
    ...(generatedDbCode ? [{ id: "db", label: "Database (SQL/Supabase)", filename: "schema_and_db.sql" }] : []),
  ];

  const handleFormatChange = async (fmtId) => {
    setCodeFormat(fmtId);
    if (!generatedHtml || fmtId === "db") return;
    if (formatCache[fmtId]) return;

    setConvertingFormat(true);
    const formData = new FormData();
    formData.append("current_html", generatedHtml);
    formData.append("target_format", fmtId);

    try {
      const res = await fetch(`${API_BASE}/convert-format`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setFormatCache((prev) => ({ ...prev, [fmtId]: data.code }));
    } catch {
      showToast("Error converting code format.");
    } finally {
      setConvertingFormat(false);
    }
  };

  const activeDisplayedCode =
    codeFormat === "db" ? generatedDbCode : formatCache[codeFormat] ?? generatedHtml;
  const activeFormatMeta = CODE_FORMATS.find((f) => f.id === codeFormat) || CODE_FORMATS[0];

  const handleCopyCode = () => {
    if (!activeDisplayedCode) return;
    navigator.clipboard.writeText(activeDisplayedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    if (!activeDisplayedCode) return;
    const blob = new Blob([activeDisplayedCode], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = activeFormatMeta.filename;
    link.click();
    showToast(`Downloaded ${activeFormatMeta.filename}!`);
  };

  const handleDownloadZip = async () => {
    if (!generatedHtml) return;
    const zip = new JSZip();
    zip.file("index.html", generatedHtml);
    if (formatCache.react) zip.file("App.jsx", formatCache.react);
    if (formatCache.php) zip.file("index.php", formatCache.php);
    if (generatedDbCode) {
      zip.file("schema_and_supabase.sql", generatedDbCode);
    }
    zip.file(
      "README.md",
      `# ${themeNote}\n\n- **Website Type:** ${websiteType}\n- **Fidelity Mode:** ${fidelityMode}\n- **Database Included:** ${
        generatedDbCode ? "Yes (schema_and_supabase.sql)" : "No"
      }\n\nGenerated with AI Sketch-to-Website (Built by Abhishek Bhosle with the help of Gemini).`
    );

    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${themeNote.toLowerCase().replace(/\s+/g, "_")}_bundle.zip`;
    link.click();
    showToast("Downloaded complete Full-Stack .zip bundle!");
  };

  // Floating Movable Drawing Sheet Window
  const renderFloatingCanvasWindow = () => {
    if (inputMode !== "draw" || winState === "closed" || winState === "minimized") return null;

    const isMax = winState === "maximized";
    const windowStyle = isMax
      ? {
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 99999,
          background: t.bg,
          display: "flex",
          flexDirection: "column",
        }
      : isMobileScreen
      ? {
          position: "relative",
          width: "100%",
          background: t.subPanel,
          border: `1px solid ${t.border}`,
          borderRadius: "10px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }
      : {
          position: "fixed",
          left: `${winPos.x}px`,
          top: `${winPos.y}px`,
          width: "410px",
          height: "420px",
          zIndex: 9500,
          background: t.panel,
          border: `1.5px solid ${t.accent}`,
          borderRadius: "12px",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        };

    const windowNode = (
      <div style={windowStyle}>
        <div
          onMouseDown={startDraggingWindow}
          onTouchStart={startDraggingWindow}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 12px",
            background: t.subPanel,
            borderBottom: `1px solid ${t.border}`,
            cursor: !isMax && !isMobileScreen ? "grab" : "default",
            userSelect: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="pulse-dot" style={{ background: t.dot }} />
            <span style={{ fontSize: "12px", fontWeight: "700", color: t.text }}>
              Drawing Sheet {isMax ? "(Full Screen)" : !isMobileScreen ? "• Drag to Move" : ""}
            </span>
          </div>

          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
            {isWinMoved && !isMax && !isMobileScreen && (
              <button
                className="dyn-btn"
                onClick={resetDockWindow}
                style={{
                  padding: "0 8px",
                  height: "24px",
                  borderRadius: "6px",
                  background: t.accent,
                  color: "#fff",
                  border: "none",
                  fontSize: "10px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
                title="Dock back to original position"
              >
                Dock Back
              </button>
            )}
            <button
              className="dyn-btn"
              onClick={() => setWinState("minimized")}
              style={{ ...styles.winCtrlBtn, background: t.panel, color: t.text, border: `1px solid ${t.border}` }}
              title="Minimize Window"
            >
              <MinimizeWinIcon />
            </button>
            <button
              className="dyn-btn"
              onClick={() => setWinState(isMax ? "normal" : "maximized")}
              style={{ ...styles.winCtrlBtn, background: t.panel, color: t.text, border: `1px solid ${t.border}` }}
              title={isMax ? "Restore Window" : "Maximize Window"}
            >
              {isMax ? <RestoreIcon /> : <MaximizeIcon />}
            </button>
            <button
              className="dyn-btn"
              onClick={() => setWinState("closed")}
              style={{ ...styles.winCtrlBtn, background: "#dc2626", color: "#fff", border: "none" }}
              title="Close Window"
            >
              <CloseWinIcon />
            </button>
          </div>
        </div>

        <div style={{ ...styles.toolBar, padding: "8px 10px 4px", position: "relative" }}>
          {[
            { id: "pen", label: "Pen" },
            { id: "select", label: "Move/Resize" },
            { id: "text", label: "Text" },
            { id: "eraser", label: "Eraser" },
          ].map((item) => (
            <button
              key={item.id}
              className="dyn-btn"
              onClick={() => setTool(item.id)}
              style={
                tool === item.id
                  ? { ...styles.toolActive, background: t.accent }
                  : { ...styles.toolBtn, background: t.subPanel, color: t.text, border: `1px solid ${t.border}` }
              }
            >
              {item.label}
            </button>
          ))}

          <button
            className="dyn-btn"
            onClick={() => setShowShapesBox(!showShapesBox)}
            style={
              showShapesBox
                ? { ...styles.toolActive, background: t.accent }
                : { ...styles.toolBtn, background: t.subPanel, color: t.text, border: `1px solid ${t.accent}` }
            }
          >
            Shapes ▾
          </button>

          <button
            className="dyn-btn"
            onClick={handleUndo}
            style={{
              ...styles.toolBtn,
              background: t.subPanel,
              color: t.text,
              border: `1px solid ${t.border}`,
            }}
          >
            Undo
          </button>
          <button className="dyn-btn" onClick={clearCanvas} style={styles.clearBtn}>
            Clear
          </button>

          {showShapesBox && (
            <div
              style={{
                position: "absolute",
                top: "40px",
                left: "10px",
                right: "10px",
                zIndex: 50,
                background: t.subPanel,
                border: `1.5px solid ${t.accent}`,
                borderRadius: "10px",
                padding: "10px",
                boxShadow: "0 14px 35px rgba(0,0,0,0.75)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", color: t.text }}>
                  Click a Shape or Ready Block (Drag & Resize on sheet)
                </span>
                <button
                  onClick={() => setShowShapesBox(false)}
                  style={{ background: "transparent", border: "none", color: t.muted, cursor: "pointer" }}
                >
                  ✕
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "5px" }}>
                {SHAPE_ITEMS.map((sh) => (
                  <button
                    key={sh.id}
                    className="dyn-btn"
                    onClick={() => handleAddShape(sh)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 8px",
                      borderRadius: "6px",
                      background: t.panel,
                      color: t.text,
                      border: `1px solid ${t.border}`,
                      fontSize: "11px",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ fontSize: "14px" }}>{sh.icon}</span>
                    <span>{sh.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ ...styles.sliderRow, color: t.muted, padding: "2px 12px 6px" }}>
          <span>Size: {brushSize}px</span>
          <input
            type="range"
            min="2"
            max="12"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            style={{ flex: 1, cursor: "pointer", accentColor: t.accent }}
          />
          <span style={{ fontSize: "11px" }}>Scroll sheet ↕</span>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            background: "#090d16",
            padding: isMax ? "16px" : "8px",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          <canvas
            ref={canvasRef}
            width={1200}
            height={1400}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{
              width: isMax ? "96%" : "100%",
              maxWidth: isMax ? "1300px" : "100%",
              height: "auto",
              display: "block",
              background: "#ffffff",
              borderRadius: "6px",
              cursor: tool === "select" ? "move" : "crosshair",
              touchAction: "none",
            }}
          />
        </div>

        {isMax && (
          <div
            style={{
              ...styles.maxFooter,
              background: t.panel,
              borderTop: `1px solid ${t.border}`,
              borderRadius: 0,
            }}
          >
            <span style={{ color: t.muted, fontSize: "12px" }}>
              Use Move/Resize to adjust shapes • Press Esc to restore
            </span>
            <button
              className="dyn-btn dyn-primary-btn"
              onClick={handleGenerate}
              disabled={loading}
              style={{ ...styles.btnPrimary, background: t.accent }}
            >
              {loading ? "Generating..." : "Convert Sketch to Website"}
            </button>
          </div>
        )}
      </div>
    );

    return !isMobileScreen ? createPortal(windowNode, document.body) : windowNode;
  };

  // उजवीकडील Live Preview आणि Live Code Editor पॅनेल
  const renderRightWorkspacePanel = () => {
    const panelStyle = isPreviewMaximized
      ? {
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 99998,
          background: t.bg,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }
      : {
          ...styles.rightPanel,
          background: t.panel,
          border: `1px solid ${t.border}`,
          minHeight: isMobileScreen ? "540px" : "auto",
        };

    const panelContent = (
      <div ref={previewSectionRef} className="dyn-panel" style={panelStyle}>
        <div
          style={{
            ...styles.tabBar,
            background: t.subPanel,
            borderBottom: `1px solid ${t.border}`,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              className="dyn-btn"
              onClick={() => setActiveTab("preview")}
              style={
                activeTab === "preview"
                  ? { ...styles.tabActive, background: t.accent, color: "#fff" }
                  : { ...styles.tab, color: t.muted }
              }
            >
              Live Preview
            </button>
            <button
              className="dyn-btn"
              onClick={() => setActiveTab("code")}
              style={
                activeTab === "code"
                  ? { ...styles.tabActive, background: t.accent, color: "#fff" }
                  : { ...styles.tab, color: t.muted }
              }
            >
              Live Code Editor ({activeFormatMeta.filename})
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            {generatedHtml && activeTab === "preview" && (
              <>
                <button
                  className="dyn-btn"
                  onClick={() => setVisualEditMode(!visualEditMode)}
                  style={
                    visualEditMode
                      ? { ...styles.miniActive, background: "#059669" }
                      : { ...styles.miniBtn, background: t.panel, color: t.text, border: `1px solid ${t.accent}` }
                  }
                >
                  {visualEditMode ? "✓ Visual Edit ON" : "✎ Visual Edit"}
                </button>

                <button
                  className="dyn-btn"
                  onClick={handleOptimizeSeo}
                  style={{ ...styles.miniBtn, background: t.panel, color: t.muted, border: `1px solid ${t.border}` }}
                  title="Auto-fix SEO Meta Tags & Accessibility"
                >
                  SEO Fix
                </button>

                {!isMobileScreen && (
                  <>
                    <button
                      className="dyn-btn"
                      onClick={() => setDeviceView("desktop")}
                      style={
                        deviceView === "desktop"
                          ? { ...styles.miniActive, background: t.accent }
                          : { ...styles.miniBtn, background: t.panel, color: t.muted, border: `1px solid ${t.border}` }
                      }
                    >
                      Desktop
                    </button>
                    <button
                      className="dyn-btn"
                      onClick={() => setDeviceView("mobile")}
                      style={
                        deviceView === "mobile"
                          ? { ...styles.miniActive, background: t.accent }
                          : { ...styles.miniBtn, background: t.panel, color: t.muted, border: `1px solid ${t.border}` }
                      }
                    >
                      Mobile
                    </button>
                  </>
                )}
              </>
            )}

            {generatedHtml && activeTab === "code" && (
              <button
                className="dyn-btn"
                onClick={handleCopyCode}
                style={{ ...styles.miniActive, background: t.accent }}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            )}

            <button
              className="dyn-btn"
              onClick={() => setIsPreviewMaximized(!isPreviewMaximized)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                padding: isPreviewMaximized ? "5px 10px" : "5px 8px",
                borderRadius: "6px",
                background: isPreviewMaximized ? "#dc2626" : t.panel,
                color: isPreviewMaximized ? "#fff" : t.text,
                border: isPreviewMaximized ? "none" : `1px solid ${t.border}`,
                fontSize: "11px",
                fontWeight: "700",
                cursor: "pointer",
              }}
              title={isPreviewMaximized ? "Minimize / Exit Fullscreen (Esc)" : "Maximize Preview"}
            >
              {isPreviewMaximized ? (
                <>
                  <RestoreIcon />
                  <span>Minimize (Esc)</span>
                </>
              ) : (
                <MaximizeIcon />
              )}
            </button>
          </div>
        </div>

        {/* Visual Preview Editor Bar (Desktop/Mobile स्वतंत्र Drag-Move + Shared Edit/Delete) */}
        {generatedHtml && activeTab === "preview" && visualEditMode && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 14px",
              background: t.subPanel,
              borderBottom: `1px solid ${t.accent}`,
              flexWrap: "wrap",
              fontSize: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "3px",
                background: t.bg,
                padding: "2px",
                borderRadius: "6px",
                border: `1px solid ${t.border}`,
              }}
            >
              <button
                className="dyn-btn"
                onClick={() => setVisualToolMode("edit")}
                style={{
                  padding: "3px 8px",
                  borderRadius: "4px",
                  background: visualToolMode === "edit" ? t.accent : "transparent",
                  color: visualToolMode === "edit" ? "#fff" : t.muted,
                  border: "none",
                  fontSize: "11px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                ✎ Edit (All Views)
              </button>
              <button
                className="dyn-btn"
                onClick={() => setVisualToolMode("move")}
                style={{
                  padding: "3px 8px",
                  borderRadius: "4px",
                  background: visualToolMode === "move" ? "#0284c7" : "transparent",
                  color: visualToolMode === "move" ? "#fff" : t.muted,
                  border: "none",
                  fontSize: "11px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                ✥ Drag ({effectiveDeviceView === "mobile" ? "Mobile Only" : "Desktop Only"})
              </button>
            </div>

            {canUndoVisual && (
              <button
                className="dyn-btn"
                onClick={() => sendVisualStyleCommand("undo", true)}
                style={{
                  padding: "4px 9px",
                  borderRadius: "5px",
                  background: t.panel,
                  color: t.text,
                  border: `1px solid ${t.border}`,
                  fontSize: "11px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                ↶ Undo
              </button>
            )}

            {!selectedElInfo ? (
              <span style={{ color: t.muted }}>
                {visualToolMode === "move"
                  ? `Drag elements for ${effectiveDeviceView.toUpperCase()} view only (other view stays untouched).`
                  : "Click any text, photo, card, or box below to edit or delete across both views!"}
              </span>
            ) : (
              <>
                <span style={{ fontWeight: "700", color: t.dot }}>
                  &lt;{selectedElInfo.tag.toLowerCase()}&gt;
                </span>

                <button
                  className="dyn-btn"
                  onClick={() => sendVisualStyleCommand("selectParent", true)}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "5px",
                    background: t.panel,
                    color: t.text,
                    border: `1px solid ${t.border}`,
                    fontSize: "11px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                  title="Select outer card or container box"
                >
                  ↑ Parent Box
                </button>

                <button
                  className="dyn-btn"
                  onClick={() => sendVisualStyleCommand("duplicate", true)}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "5px",
                    background: t.panel,
                    color: t.text,
                    border: `1px solid ${t.accent}`,
                    fontSize: "11px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                  title="Duplicate selected card, button, or photo"
                >
                  ⧉ Duplicate
                </button>

                {visualToolMode === "move" && (
                  <button
                    className="dyn-btn"
                    onClick={() => sendVisualStyleCommand("resetPos", true)}
                    style={{
                      padding: "4px 8px",
                      borderRadius: "5px",
                      background: t.panel,
                      color: t.muted,
                      border: `1px solid ${t.border}`,
                      fontSize: "11px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                    title={`Reset ${effectiveDeviceView} position only`}
                  >
                    Reset {effectiveDeviceView === "mobile" ? "Mobile" : "Desktop"} Pos
                  </button>
                )}

                <button
                  className="dyn-btn"
                  onClick={() => sendVisualStyleCommand("delete", true)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: "5px",
                    background: "#dc2626",
                    color: "#fff",
                    border: "none",
                    fontSize: "11px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                  title="Remove selected element from both Desktop & Mobile views"
                >
                  🗑 Delete
                </button>

                {selectedElInfo.tag === "IMG" ? (
                  <>
                    <input
                      type="text"
                      value={selectedElInfo.src}
                      onChange={(e) => sendVisualStyleCommand("src", e.target.value)}
                      placeholder="Paste new image URL..."
                      style={{
                        padding: "4px 8px",
                        borderRadius: "5px",
                        background: t.bg,
                        color: t.text,
                        border: `1px solid ${t.border}`,
                        fontSize: "12px",
                      }}
                    />
                    <label
                      style={{
                        padding: "4px 9px",
                        borderRadius: "5px",
                        background: t.accent,
                        color: "#fff",
                        cursor: "pointer",
                        fontSize: "11px",
                        fontWeight: "600",
                      }}
                    >
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const reader = new FileReader();
                            reader.onload = () => sendVisualStyleCommand("src", reader.result);
                            reader.readAsDataURL(f);
                          }
                        }}
                      />
                    </label>
                  </>
                ) : visualToolMode === "edit" && !selectedElInfo.hasChildren ? (
                  <input
                    type="text"
                    value={selectedElInfo.text}
                    onChange={(e) => sendVisualStyleCommand("text", e.target.value)}
                    placeholder="Edit text..."
                    style={{
                      padding: "4px 8px",
                      borderRadius: "5px",
                      background: t.bg,
                      color: t.text,
                      border: `1px solid ${t.border}`,
                      fontSize: "12px",
                    }}
                  />
                ) : null}

                <label style={{ display: "flex", alignItems: "center", gap: "4px", color: t.muted }}>
                  Size:
                  <input
                    type="number"
                    min="10"
                    max="96"
                    value={selectedElInfo.fontSize}
                    onChange={(e) => sendVisualStyleCommand("fontSize", e.target.value)}
                    style={{
                      width: "48px",
                      padding: "3px 5px",
                      borderRadius: "5px",
                      background: t.bg,
                      color: t.text,
                      border: `1px solid ${t.border}`,
                    }}
                  />
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "4px", color: t.muted }}>
                  Radius:
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={selectedElInfo.borderRadius ?? 0}
                    onChange={(e) => sendVisualStyleCommand("borderRadius", e.target.value)}
                    style={{
                      width: "48px",
                      padding: "3px 5px",
                      borderRadius: "5px",
                      background: t.bg,
                      color: t.text,
                      border: `1px solid ${t.border}`,
                    }}
                  />
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "4px", color: t.muted }}>
                  Text:
                  <input
                    type="color"
                    value={selectedElInfo.color}
                    onChange={(e) => sendVisualStyleCommand("color", e.target.value)}
                    style={{ width: "24px", height: "22px", border: "none", cursor: "pointer" }}
                  />
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "4px", color: t.muted }}>
                  Fill:
                  <input
                    type="color"
                    value={selectedElInfo.bgColor}
                    onChange={(e) => sendVisualStyleCommand("bgColor", e.target.value)}
                    style={{ width: "24px", height: "22px", border: "none", cursor: "pointer" }}
                  />
                </label>
              </>
            )}
          </div>
        )}

        {generatedHtml && activeTab === "code" && (
          <div
            style={{
              ...styles.formatBar,
              background: t.subPanel,
              borderBottom: `1px solid ${t.border}`,
            }}
          >
            {CODE_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                className="dyn-btn"
                onClick={() => handleFormatChange(fmt.id)}
                style={
                  codeFormat === fmt.id
                    ? { ...styles.fmtActive, background: t.accent }
                    : { ...styles.fmtBtn, background: t.panel, color: t.muted, border: `1px solid ${t.border}` }
                }
              >
                {fmt.label}
              </button>
            ))}
          </div>
        )}

        {!previewSrcDoc ? (
          <div style={{ ...styles.placeholder, color: t.muted }}>
            <div>
              <h3 style={{ color: t.text, marginBottom: "8px", fontSize: "17px" }}>
                Ready to build your Full-Stack Website?
              </h3>
              <p style={{ margin: 0, fontSize: "13px" }}>
                Draw shapes/wireframes in the floating sheet, pick <strong>Exact Shape</strong> or{" "}
                <strong>Pro Upgrade</strong>, and click <strong>"Convert Sketch to Website"</strong>.
              </p>
            </div>
          </div>
        ) : activeTab === "preview" ? (
          <div style={styles.previewWrapper}>
            <iframe
              ref={iframeRef}
              onLoad={syncVisualModeToIframe}
              title="Live Preview"
              srcDoc={getPreviewDocWithVisualBridge(previewSrcDoc)}
              style={{
                ...styles.iframe,
                width: !isMobileScreen && deviceView === "mobile" ? "390px" : "100%",
                borderRadius: !isMobileScreen && deviceView === "mobile" ? "16px" : "0",
              }}
            />
          </div>
        ) : convertingFormat ? (
          <div style={{ ...styles.placeholder, color: t.muted }}>
            <p>Converting code to {activeFormatMeta.label}...</p>
          </div>
        ) : (
          <textarea
            value={activeDisplayedCode}
            onChange={(e) => handleLiveCodeEdit(e.target.value)}
            spellCheck={false}
            style={styles.codeEditor}
          />
        )}
      </div>
    );

    return isPreviewMaximized ? createPortal(panelContent, document.body) : panelContent;
  };

  return (
    <div
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      style={{
        ...styles.page,
        backgroundColor: t.bg,
        color: t.text,
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background: `radial-gradient(520px circle at ${mousePos.x}px ${mousePos.y}px, ${t.accentGlow}, transparent 75%)`,
        }}
      />

      <header
        style={{
          ...styles.header,
          background: t.panel,
          borderBottom: `1px solid ${t.border}`,
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <h2
            className="dynamic-title"
            style={{
              margin: 0,
              fontSize: isMobileScreen ? "17px" : "20px",
              fontWeight: "800",
              backgroundImage: t.titleGrad,
            }}
          >
            AI Sketch-to-Website
          </h2>
          <span
            style={{
              ...styles.badge,
              background: t.subPanel,
              border: `1px solid ${t.border}`,
              color: t.text,
            }}
          >
            <span className="pulse-dot" style={{ background: t.dot, marginRight: "6px" }} />
            Wireframe → Full-Stack Code
          </span>

          <button
            className="dyn-btn"
            onClick={handleNewProject}
            style={{
              padding: "5px 11px",
              borderRadius: "99px",
              background: t.accent,
              color: "#fff",
              border: "none",
              fontSize: "11px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            + New Project
          </button>

          {inputMode === "draw" && (winState === "minimized" || winState === "closed" || isWinMoved) && (
            <button
              className="dyn-btn"
              onClick={resetDockWindow}
              style={{
                padding: "5px 11px",
                borderRadius: "99px",
                background: t.subPanel,
                color: t.text,
                border: `1px solid ${t.accent}`,
                fontSize: "11px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              {winState === "minimized"
                ? "Restore Drawing Sheet"
                : winState === "closed"
                ? "Open Drawing Sheet"
                : "Dock Drawing Sheet"}
            </button>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {statusMsg && <span style={styles.toast}>{statusMsg}</span>}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: t.subPanel,
              padding: "5px 10px",
              borderRadius: "99px",
              border: `1px solid ${t.border}`,
            }}
          >
            <span style={{ fontSize: "11px", color: t.muted, fontWeight: "600" }}>UI Theme:</span>
            {Object.entries(UI_THEMES).map(([key, themeObj]) => (
              <button
                key={key}
                className="dyn-btn"
                onClick={() => {
                  setUiThemeKey(key);
                  showToast(`Theme switched to ${themeObj.name}`);
                }}
                title={themeObj.name}
                style={{
                  width: uiThemeKey === key ? "22px" : "16px",
                  height: "16px",
                  borderRadius: "99px",
                  background: themeObj.dot,
                  border: uiThemeKey === key ? `2px solid ${t.text}` : "1px solid transparent",
                  cursor: "pointer",
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>
      </header>

      <div
        style={{
          ...styles.container,
          gridTemplateColumns: isMobileScreen ? "1fr" : "430px 1fr",
          height: isMobileScreen ? "auto" : "calc(100vh - 96px)",
          position: "relative",
          zIndex: 5,
        }}
      >
        <div
          className="dyn-panel"
          style={{
            ...styles.leftPanel,
            background: t.panel,
            border: `1px solid ${t.border}`,
          }}
        >
          <div style={{ ...styles.modeSwitch, background: t.subPanel, border: `1px solid ${t.border}` }}>
            <button
              className="dyn-btn"
              onClick={() => {
                setInputMode("draw");
                if (winState === "closed") setWinState("normal");
              }}
              style={
                inputMode === "draw"
                  ? { ...styles.modeActive, background: t.accent }
                  : { ...styles.modeBtn, color: t.muted }
              }
            >
              Draw Sketch
            </button>
            <button
              className="dyn-btn"
              onClick={() => setInputMode("upload")}
              style={
                inputMode === "upload"
                  ? { ...styles.modeActive, background: t.accent }
                  : { ...styles.modeBtn, color: t.muted }
              }
            >
              Upload Photo
            </button>
          </div>

          {inputMode === "draw" ? (
            isMobileScreen ? (
              winState === "minimized" || winState === "closed" ? (
                <div
                  style={{
                    ...styles.dropZone,
                    background: t.subPanel,
                    border: `1px dashed ${t.border}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: "12px", color: t.muted }}>Drawing Sheet is {winState}</span>
                  <button
                    className="dyn-btn"
                    onClick={() => setWinState("normal")}
                    style={{ ...styles.refineBtn, background: t.accent, padding: "6px 12px" }}
                  >
                    Open Sheet
                  </button>
                </div>
              ) : (
                renderFloatingCanvasWindow()
              )
            ) : (
              <>
                {renderFloatingCanvasWindow()}
                <div
                  style={{
                    height: winState === "normal" && !isWinMoved ? "422px" : "64px",
                    borderRadius: "10px",
                    border: `1px dashed ${t.border}`,
                    background: t.subPanel,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "10px",
                    textAlign: "center",
                    transition: "height 0.25s ease",
                  }}
                >
                  <span style={{ fontSize: "12px", color: t.muted }}>
                    {winState === "normal" && !isWinMoved
                      ? "Floating Drawing Window active (Drag title bar to move)"
                      : isWinMoved && winState === "normal"
                      ? "Drawing Window is floating freely"
                      : `Drawing Window is ${winState}`}
                  </span>
                  {(winState !== "normal" || isWinMoved) && (
                    <button
                      className="dyn-btn"
                      onClick={resetDockWindow}
                      style={{ ...styles.refineBtn, background: t.accent, padding: "5px 14px" }}
                    >
                      Dock Back Drawing Sheet
                    </button>
                  )}
                </div>
              </>
            )
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                loadSelectedFile(e.dataTransfer.files[0]);
              }}
              style={{
                ...styles.dropZone,
                background: t.subPanel,
                border: `2px dashed ${t.border}`,
              }}
            >
              <input
                id="fileInput"
                type="file"
                accept="image/*"
                onChange={(e) => loadSelectedFile(e.target.files[0])}
                style={{ display: "none" }}
              />
              <label htmlFor="fileInput" style={{ cursor: "pointer", display: "block" }}>
                {previewImg ? (
                  <img src={previewImg} alt="Sketch Preview" style={styles.sketchImg} />
                ) : (
                  <div style={{ padding: "20px 10px", color: t.muted, fontSize: "13px" }}>
                    <strong>Click to upload a sketch image</strong>
                    <br />
                    or Drag & Drop / press <code>Ctrl + V</code> to paste
                  </div>
                )}
              </label>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label style={{ ...styles.label, color: t.muted }}>Website Type</label>
            <select
              value={websiteType}
              onChange={(e) => setWebsiteType(e.target.value)}
              style={{
                ...styles.input,
                background: t.subPanel,
                color: t.text,
                border: `1px solid ${t.border}`,
                cursor: "pointer",
              }}
            >
              {WEBSITE_TYPES.map((wt) => (
                <option key={wt} value={wt} style={{ background: "#0f172a", color: "#fff" }}>
                  {wt}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label style={{ ...styles.label, color: t.muted }}>Sketch Output Mode</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              <button
                className="dyn-btn"
                onClick={() => setFidelityMode("exact")}
                style={
                  fidelityMode === "exact"
                    ? { ...styles.modeActive, background: t.accent, fontSize: "11px" }
                    : { ...styles.modeBtn, background: t.subPanel, color: t.muted, border: `1px solid ${t.border}`, fontSize: "11px" }
                }
              >
                ★ As-Is Exact Shape
              </button>
              <button
                className="dyn-btn"
                onClick={() => setFidelityMode("pro")}
                style={
                  fidelityMode === "pro"
                    ? { ...styles.modeActive, background: t.accent, fontSize: "11px" }
                    : { ...styles.modeBtn, background: t.subPanel, color: t.muted, border: `1px solid ${t.border}`, fontSize: "11px" }
                }
              >
                ✦ High-Level Pro Upgrade
              </button>
            </div>
          </div>

          <div
            onClick={() => setWithDb(!withDb)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 11px",
              borderRadius: "8px",
              background: t.subPanel,
              border: `1px solid ${withDb ? t.accent : t.border}`,
              cursor: "pointer",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", fontWeight: "700", color: t.text }}>
                Database Connectivity (SQL & Supabase)
              </div>
              <div style={{ fontSize: "10.5px", color: t.muted }}>
                {withDb ? "ON: Auto-generates matching SQL + Supabase schema" : "OFF: Frontend code only"}
              </div>
            </div>
            <div
              style={{
                width: "40px",
                height: "22px",
                borderRadius: "99px",
                background: withDb ? t.accent : "#334155",
                padding: "2px",
                transition: "background 0.2s",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  background: "#fff",
                  transform: withDb ? "translateX(18px)" : "translateX(0px)",
                  transition: "transform 0.2s",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ ...styles.label, color: t.muted }}>Visual Style / Theme</label>
            <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  className="dyn-btn"
                  onClick={() => setPrimaryColor(c)}
                  style={{
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    background: c,
                    border: primaryColor === c ? `2px solid ${t.text}` : "1px solid transparent",
                    cursor: "pointer",
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </div>

          <input
            type="text"
            value={themeNote}
            onChange={(e) => setThemeNote(e.target.value)}
            placeholder="Describe your preferred website theme..."
            style={{
              ...styles.input,
              background: t.subPanel,
              color: t.text,
              border: `1px solid ${t.border}`,
            }}
          />
          <div style={styles.chipWrap}>
            {QUICK_THEMES.map((item) => (
              <button
                key={item}
                className="dyn-btn"
                onClick={() => setThemeNote(item)}
                style={
                  themeNote === item
                    ? { ...styles.chipActive, background: t.accent, color: "#fff", borderColor: t.accent }
                    : { ...styles.chip, background: t.subPanel, color: t.muted, border: `1px solid ${t.border}` }
                }
              >
                {item}
              </button>
            ))}
          </div>

          <button
            className="dyn-btn dyn-primary-btn"
            onClick={handleGenerate}
            disabled={loading}
            style={{
              ...styles.btnPrimary,
              background: t.accent,
              boxShadow: `0 6px 20px -4px ${t.accentGlow}`,
            }}
          >
            {loading ? "Generating Website..." : "Convert Sketch to Website"}
          </button>

          {generatedHtml && (
            <div
              style={{
                ...styles.refineBox,
                background: t.subPanel,
                border: `1px solid ${t.border}`,
              }}
            >
              <label style={{ fontSize: "12px", color: t.dot, fontWeight: "600" }}>
                Quick AI Edit (Request changes):
              </label>
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  type="text"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                  placeholder="e.g., Add pricing section, change navbar..."
                  style={{
                    ...styles.input,
                    flex: 1,
                    padding: "7px 9px",
                    fontSize: "12px",
                    background: t.bg,
                    color: t.text,
                    border: `1px solid ${t.border}`,
                  }}
                />
                <button
                  className="dyn-btn"
                  onClick={handleRefine}
                  disabled={refining || !editPrompt.trim()}
                  style={{ ...styles.refineBtn, background: t.accent }}
                >
                  {refining ? "..." : "Apply"}
                </button>
              </div>
            </div>
          )}

          {generatedHtml && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              <button className="dyn-btn" onClick={handleDownloadSingle} style={styles.btnSecondary}>
                Download {activeFormatMeta.filename}
              </button>
              <button
                className="dyn-btn"
                onClick={handleDownloadZip}
                style={{ ...styles.btnSecondary, background: "#0284c7" }}
              >
                Full-Stack .zip
              </button>
            </div>
          )}

          <div
            style={{
              marginTop: "2px",
              padding: "10px",
              borderRadius: "9px",
              background: t.subPanel,
              border: `1px solid ${t.border}`,
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "11px", fontWeight: "700", color: t.muted }}>
                Recent Projects ({savedProjects.length}/5 Auto-Saved)
              </span>
              {savedProjects.length > 0 && (
                <button
                  onClick={clearAllHistory}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#f87171",
                    fontSize: "11px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            {savedProjects.length === 0 ? (
              <span style={{ fontSize: "11px", color: t.muted }}>
                Your last 5 generated websites save here automatically.
              </span>
            ) : (
              savedProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => {
                    applyNewHtmlToWorkspace(proj.html);
                    setGeneratedDbCode(proj.dbCode || "");
                    setCodeFormat("html");
                    setFormatCache({
                      html: proj.html,
                      ...(proj.dbCode ? { db: proj.dbCode } : {}),
                    });
                    setActiveTab("preview");
                    showToast(`Loaded "${proj.title}"`);
                  }}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    background: t.panel,
                    border: `1px solid ${t.border}`,
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "250px" }}>
                    <strong style={{ color: t.text }}>{proj.title}</strong>{" "}
                    <span style={{ fontSize: "10px", color: t.muted }}>({proj.createdAt})</span>
                  </div>
                  <button
                    onClick={(e) => deleteProjectFromHistory(proj.id, e)}
                    title="Delete Project"
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#ef4444",
                      fontWeight: "bold",
                      cursor: "pointer",
                      padding: "2px 6px",
                      fontSize: "12px",
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {renderRightWorkspacePanel()}
      </div>

      <footer
        style={{
          ...styles.footer,
          background: t.subPanel,
          color: t.muted,
          borderTop: `1px solid ${t.border}`,
          position: "relative",
          zIndex: 10,
        }}
      >
        Built by <strong style={{ color: t.text }}>Abhishek Bhosle</strong> with the help of{" "}
        <span style={{ color: t.dot, fontWeight: "700" }}>Gemini</span>
      </footer>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column", transition: "background-color 0.3s ease, color 0.3s ease" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 18px", flexWrap: "wrap", gap: "8px" },
  badge: { display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "600" },
  toast: { background: "#059669", color: "#fff", padding: "4px 11px", borderRadius: "99px", fontSize: "12px", fontWeight: "600" },
  container: { display: "grid", gap: "14px", padding: "14px", flex: 1 },
  leftPanel: { padding: "14px", borderRadius: "12px", display: "flex", flexDirection: "column", gap: "9px", overflowY: "auto" },
  modeSwitch: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", padding: "4px", borderRadius: "9px" },
  modeBtn: { padding: "7px", background: "transparent", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "13px" },
  modeActive: { padding: "7px", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "13px" },
  winCtrlBtn: { display: "flex", alignItems: "center", justifyContent: "center", width: "26px", height: "24px", borderRadius: "6px", cursor: "pointer", padding: 0 },
  toolBar: { display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" },
  toolBtn: { flex: 1, padding: "5px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  toolActive: { flex: 1, padding: "5px 6px", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" },
  clearBtn: { flex: 1, padding: "5px 6px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  sliderRow: { display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" },
  maxFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", flexWrap: "wrap", gap: "8px" },
  dropZone: { borderRadius: "8px", padding: "10px", textAlign: "center" },
  sketchImg: { maxWidth: "100%", maxHeight: "180px", borderRadius: "6px" },
  label: { fontSize: "12px", fontWeight: "600" },
  input: { padding: "8px 10px", borderRadius: "7px", fontSize: "13px", outline: "none" },
  chipWrap: { display: "flex", flexWrap: "wrap", gap: "5px" },
  chip: { padding: "4px 9px", borderRadius: "99px", fontSize: "11px", cursor: "pointer" },
  chipActive: { padding: "4px 9px", border: "1px solid transparent", borderRadius: "99px", fontSize: "11px", fontWeight: "600", cursor: "pointer" },
  btnPrimary: { padding: "11px", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" },
  btnSecondary: { padding: "9px", background: "#059669", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  refineBox: { padding: "9px", borderRadius: "8px", display: "flex", flexDirection: "column", gap: "6px" },
  refineBtn: { padding: "0 12px", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  rightPanel: { borderRadius: "12px", display: "flex", flexDirection: "column", overflow: "hidden" },
  tabBar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", gap: "6px" },
  tab: { padding: "6px 10px", background: "transparent", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  tabActive: { padding: "6px 10px", borderRadius: "6px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  formatBar: { display: "flex", gap: "6px", padding: "7px 12px", overflowX: "auto" },
  fmtBtn: { padding: "5px 10px", borderRadius: "6px", fontSize: "11px", cursor: "pointer", whiteSpace: "nowrap" },
  fmtActive: { padding: "5px 10px", color: "#fff", border: "none", borderRadius: "6px", fontSize: "11px", fontWeight: "600", cursor: "pointer", whiteSpace: "nowrap" },
  miniBtn: { padding: "5px 9px", borderRadius: "5px", cursor: "pointer", fontSize: "11px" },
  miniActive: { padding: "5px 9px", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  placeholder: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center" },
  previewWrapper: { flex: 1, display: "flex", justifyContent: "center", background: "#090d16", overflow: "auto" },
  iframe: { height: "100%", minHeight: "460px", border: "none", background: "#fff", transition: "width 0.25s ease" },
  codeEditor: { flex: 1, width: "100%", margin: 0, padding: "14px", border: "none", outline: "none", resize: "none", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: "12.5px", lineHeight: "1.55", background: "#020617", color: "#38bdf8" },
  footer: { textAlign: "center", padding: "10px 16px", fontSize: "12px" },
};