import { useState, useRef, useEffect } from "react";

// पूर्ण अॅपचा लूक बदलण्यासाठी ५ UI थीम्स
const UI_THEMES = {
  indigo: {
    name: "Midnight Indigo",
    dot: "#6366f1",
    bg: "#090e1a",
    panel: "rgba(30, 41, 59, 0.78)",
    subPanel: "#0f172a",
    border: "rgba(99, 102, 241, 0.28)",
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
    panel: "rgba(26, 13, 46, 0.82)",
    subPanel: "#120724",
    border: "rgba(236, 72, 153, 0.32)",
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
    panel: "rgba(11, 36, 29, 0.82)",
    subPanel: "#061a14",
    border: "rgba(16, 185, 129, 0.28)",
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
    panel: "rgba(38, 22, 14, 0.82)",
    subPanel: "#1c100a",
    border: "rgba(245, 158, 11, 0.3)",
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
    panel: "rgba(255, 255, 255, 0.9)",
    subPanel: "#f8fafc",
    border: "rgba(148, 163, 184, 0.45)",
    text: "#0f172a",
    muted: "#475569",
    accent: "#2563eb",
    accentGlow: "rgba(37, 99, 235, 0.14)",
    titleGrad: "linear-gradient(90deg, #1d4ed8, #0284c7, #7c3aed)",
  },
};

const QUICK_THEMES = [
  "Modern Dark SaaS",
  "Minimalist Portfolio",
  "Cozy Coffee Shop",
  "Tech Startup Landing",
  "College Event Portal",
];

const COLOR_SWATCHES = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#e11d48", "#8b5cf6"];

const CODE_FORMATS = [
  { id: "html", label: "HTML + Tailwind", filename: "index.html" },
  { id: "react", label: "React (JSX)", filename: "App.jsx" },
  { id: "vanilla", label: "Pure HTML/CSS/JS", filename: "index_vanilla.html" },
  { id: "php", label: "PHP Template", filename: "index.php" },
];

// Maximize आणि Minimize साठी स्वच्छ SVG आयकॉन्स
const MaximizeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
  </svg>
);

const MinimizeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
  </svg>
);

export default function App() {
  // निवडलेली UI थीम आणि माऊस स्पॉटलाईट कोऑर्डिनेट्स
  const [uiThemeKey, setUiThemeKey] = useState("indigo");
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const t = UI_THEMES[uiThemeKey];

  const [inputMode, setInputMode] = useState("draw"); // "draw" | "upload"
  const [file, setFile] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [themeNote, setThemeNote] = useState("Modern Dark SaaS");
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");

  // जनरेट झालेला कोड आणि ४ वेगवेगळ्या भाषांचे स्टेट्स
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [codeFormat, setCodeFormat] = useState("html");
  const [formatCache, setFormatCache] = useState({});
  const [convertingFormat, setConvertingFormat] = useState(false);

  // Chat-to-Edit साठी स्टेट्स
  const [editPrompt, setEditPrompt] = useState("");
  const [refining, setRefining] = useState(false);

  // लेआउट आणि व्ह्यू स्टेट्स
  const [activeTab, setActiveTab] = useState("preview");
  const [deviceView, setDeviceView] = useState("desktop");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isMobileScreen, setIsMobileScreen] = useState(window.innerWidth <= 850);

  // कॅनव्हास आणि Maximize/Minimize स्टेट्स
  const canvasRef = useRef(null);
  const previewSectionRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pen"); // "pen" | "box" | "text" | "eraser"
  const [brushSize, setBrushSize] = useState(4);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [history, setHistory] = useState([]);
  const [boxStart, setBoxStart] = useState(null);
  const [snapshotBeforeBox, setSnapshotBeforeBox] = useState(null);

  const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

  // स्क्रीन साईज बदलल्यास मोबाईल/डेस्कटॉप लेआउट अपडेट करणे
  useEffect(() => {
    const handleResize = () => setIsMobileScreen(window.innerWidth <= 850);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // कॅनव्हास पांढऱ्या बॅकग्राउंडसह सेट करणे (पूर्ण लांब वेबसाईट स्केचसाठी 1200x1400 साईज)
  useEffect(() => {
    if (inputMode === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      if (history.length === 0) {
        setHistory([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
      }
    }
  }, [inputMode]);

  // Esc बटण दाबल्यावर Maximize स्क्रीन बंद करणे
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMaximized(false);
        setIsPreviewMaximized(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Ctrl+V ने थेट क्लिपबोर्डवरून इमेज पेस्ट करणे
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let item of items) {
        if (item.type.startsWith("image/")) {
          const pastedFile = item.getAsFile();
          setInputMode("upload");
          setIsMaximized(false);
          setFile(pastedFile);
          setPreviewImg(URL.createObjectURL(pastedFile));
          showToast("Image pasted from clipboard!");
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  // माऊस आणि टचचे अचूक कोऑर्डिनेट्स काढणे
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

  // Undo साठी कॅनव्हासचा स्नॅपशॉट सेव्ह करणे
  const saveHistorySnap = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-15), snap]);
  };

  const startDrawing = (e) => {
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (tool === "text") {
      const label = window.prompt("Enter wireframe label (e.g., Navbar, Hero Image, Login):");
      if (label && label.trim()) {
        ctx.font = "bold 28px system-ui, sans-serif";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(label.trim(), x, y);
        saveHistorySnap();
      }
      return;
    }

    if (tool === "box") {
      setBoxStart({ x, y });
      setSnapshotBeforeBox(ctx.getImageData(0, 0, canvas.width, canvas.height));
      setIsDrawing(true);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    if (e.touches) e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext("2d");

    if (tool === "box" && boxStart && snapshotBeforeBox) {
      ctx.putImageData(snapshotBeforeBox, 0, 0);
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = "#0f172a";
      ctx.strokeRect(boxStart.x, boxStart.y, x - boxStart.x, y - boxStart.y);
      return;
    }

    ctx.lineWidth = tool === "eraser" ? brushSize * 6 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : "#0f172a";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setBoxStart(null);
    setSnapshotBeforeBox(null);
    saveHistorySnap();
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const newHist = history.slice(0, -1);
    const lastState = newHist[newHist.length - 1];
    const ctx = canvasRef.current.getContext("2d");
    ctx.putImageData(lastState, 0, 0);
    setHistory(newHist);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const loadSelectedFile = (selected) => {
    if (selected && selected.type.startsWith("image/")) {
      setFile(selected);
      setPreviewImg(URL.createObjectURL(selected));
    }
  };

  // स्केच बॅकएंडला पाठवून वेबसाईट जनरेट करणे
  const sendToBackend = async (imageBlob, filename) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", imageBlob, filename);
    formData.append("theme_note", themeNote);
    formData.append("primary_color", primaryColor);

    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setGeneratedHtml(data.html);
      setCodeFormat("html");
      setFormatCache({ html: data.html });
      setActiveTab("preview");
      setIsMaximized(false);
      showToast(
        data.mode === "ai_live"
          ? "Dynamic website generated successfully!"
          : "Smart interactive layout generated!"
      );
      if (isMobileScreen && previewSectionRef.current) {
        setTimeout(() => {
          previewSectionRef.current.scrollIntoView({ behavior: "smooth" });
        }, 200);
      }
    } catch (err) {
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
      canvasRef.current.toBlob((blob) => {
        if (blob) sendToBackend(blob, "drawn_sketch.png");
      }, "image/png");
    }
  };

  // तयार झालेल्या वेबसाईटमध्ये नवीन सूचना देऊन बदल करणे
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
      setGeneratedHtml(data.html);
      setCodeFormat("html");
      setFormatCache({ html: data.html });
      setEditPrompt("");
      setActiveTab("preview");
      showToast("Website updated with your changes!");
    } catch (err) {
      showToast("Failed to apply changes.");
    } finally {
      setRefining(false);
    }
  };

  // HTML, React, Vanilla आणि PHP या ४ फॉरमॅटमध्ये कोड बदलणे
  const handleFormatChange = async (fmtId) => {
    setCodeFormat(fmtId);
    if (!generatedHtml) return;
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
    } catch (err) {
      showToast("Error converting code format.");
    } finally {
      setConvertingFormat(false);
    }
  };

  const activeDisplayedCode = formatCache[codeFormat] || generatedHtml;
  const activeFormatMeta = CODE_FORMATS.find((f) => f.id === codeFormat) || CODE_FORMATS[0];

  const handleCopyCode = () => {
    if (!activeDisplayedCode) return;
    navigator.clipboard.writeText(activeDisplayedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!activeDisplayedCode) return;
    const blob = new Blob([activeDisplayedCode], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = activeFormatMeta.filename;
    link.click();
    showToast(`Downloaded ${activeFormatMeta.filename}!`);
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
      {/* माऊससोबत फिरणारा सॉफ्ट स्पॉटलाईट ग्लो */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background: `radial-gradient(520px circle at ${mousePos.x}px ${mousePos.y}px, ${t.accentGlow}, transparent 75%)`,
        }}
      />

      {/* वरचा नेव्हिगेशन बार + ५ UI थीम स्विचर */}
      <header
        style={{
          ...styles.header,
          background: t.panel,
          borderBottom: `1px solid ${t.border}`,
          backdropFilter: "blur(12px)",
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
            Wireframe → Dynamic Code
          </span>
        </div>

        {/* उजवीकडे ५ UI थीम्स निवडण्याचे बटणे */}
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

      {/* मुख्य रिस्पॉन्सिव्ह ग्रिड */}
      <div
        style={{
          ...styles.container,
          gridTemplateColumns: isMobileScreen ? "1fr" : "415px 1fr",
          height: isMobileScreen ? "auto" : "calc(100vh - 96px)",
          position: "relative",
          zIndex: 5,
        }}
      >
        {/* डावी बाजू: ड्रॉइंग कॅनव्हास आणि कंट्रोल्स */}
        <div
          className="dyn-panel"
          style={{
            ...styles.leftPanel,
            background: t.panel,
            border: `1px solid ${t.border}`,
            backdropFilter: "blur(12px)",
          }}
        >
          <div style={{ ...styles.modeSwitch, background: t.subPanel, border: `1px solid ${t.border}` }}>
            <button
              className="dyn-btn"
              onClick={() => setInputMode("draw")}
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
              onClick={() => {
                setInputMode("upload");
                setIsMaximized(false);
              }}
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
            <div
              style={
                isMaximized
                  ? { ...styles.maximizedOverlay, background: t.bg }
                  : styles.drawBox
              }
            >
              {/* ड्रॉइंग टूलबार */}
              <div style={styles.toolBar}>
                {["pen", "box", "text", "eraser"].map((item) => (
                  <button
                    key={item}
                    className="dyn-btn"
                    onClick={() => setTool(item)}
                    style={
                      tool === item
                        ? { ...styles.toolActive, background: t.accent }
                        : { ...styles.toolBtn, background: t.subPanel, color: t.text, border: `1px solid ${t.border}` }
                    }
                  >
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </button>
                ))}
                <button
                  className="dyn-btn"
                  onClick={handleUndo}
                  disabled={history.length <= 1}
                  style={{
                    ...styles.toolBtn,
                    background: t.subPanel,
                    color: t.text,
                    border: `1px solid ${t.border}`,
                    opacity: history.length <= 1 ? 0.45 : 1,
                  }}
                >
                  Undo
                </button>
                <button className="dyn-btn" onClick={clearCanvas} style={styles.clearBtn}>
                  Clear
                </button>
                {/* फक्त SVG लोगो असलेले Maximize / Minimize बटण */}
                <button
                  className="dyn-btn"
                  onClick={() => setIsMaximized(!isMaximized)}
                  style={{
                    ...styles.iconBtn,
                    background: t.subPanel,
                    color: t.text,
                    border: `1px solid ${t.border}`,
                  }}
                  title={isMaximized ? "Minimize" : "Maximize"}
                  aria-label={isMaximized ? "Minimize Canvas" : "Maximize Canvas"}
                >
                  {isMaximized ? <MinimizeIcon /> : <MaximizeIcon />}
                </button>
              </div>

              <div style={{ ...styles.sliderRow, color: t.muted }}>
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

              {/* स्क्रोल करता येणारा कॅनव्हास बॉक्स */}
              <div
                style={
                  isMaximized
                    ? { ...styles.canvasScrollMax, border: `2px solid ${t.accent}` }
                    : { ...styles.canvasScrollNormal, border: `1px solid ${t.border}` }
                }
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
                  style={isMaximized ? styles.canvasFullMax : styles.canvasFullNormal}
                />
              </div>

              {isMaximized && (
                <div
                  style={{
                    ...styles.maxFooter,
                    background: t.panel,
                    border: `1px solid ${t.border}`,
                  }}
                >
                  <span style={{ color: t.muted, fontSize: "12px" }}>
                    Scroll inside the sheet for full-page layouts • Press Esc to exit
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
          ) : (
            /* फोटो अपलोड किंवा Drag & Drop बॉक्स */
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
                  <div style={{ padding: "22px 10px", color: t.muted, fontSize: "13px" }}>
                    <strong>Click to upload a sketch image</strong>
                    <br />
                    or Drag & Drop / press <code>Ctrl + V</code> to paste
                  </div>
                )}
              </label>
            </div>
          )}

          {/* जनरेट होणाऱ्या वेबसाईटची थीम आणि मुख्य रंग */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ ...styles.label, color: t.muted }}>Website Style / Theme</label>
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
                  title={`Generated Site Accent: ${c}`}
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
            {loading ? "Generating Dynamic Website..." : "Convert Sketch to Website"}
          </button>

          {/* तयार झालेल्या साईटमध्ये झटपट बदल करण्यासाठी AI Edit बॉक्स */}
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
                  placeholder="e.g., Add a contact form, make header blue..."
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
            <button className="dyn-btn" onClick={handleDownload} style={styles.btnSecondary}>
              Download {activeFormatMeta.filename}
            </button>
          )}
        </div>

        {/* उजवी बाजू: Live Preview आणि ४ कोड भाषांचे आउटपुट */}
        <div
          ref={previewSectionRef}
          className="dyn-panel"
          style={{
            ...(isPreviewMaximized
              ? { ...styles.previewMaximizedOverlay, background: t.bg }
              : {
                  ...styles.rightPanel,
                  background: t.panel,
                  border: `1px solid ${t.border}`,
                  backdropFilter: "blur(12px)",
                }),
            minHeight: isMobileScreen && !isPreviewMaximized ? "520px" : "auto",
          }}
        >
          <div
            style={{
              ...styles.tabBar,
              background: t.subPanel,
              borderBottom: `1px solid ${t.border}`,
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
                Code ({activeFormatMeta.filename})
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
              {generatedHtml && activeTab === "preview" && !isMobileScreen && (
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

              {generatedHtml && activeTab === "code" && (
                <button
                  className="dyn-btn"
                  onClick={handleCopyCode}
                  style={{ ...styles.miniActive, background: t.accent }}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}

              {/* फक्त SVG लोगो असलेले Maximize / Minimize बटण */}
              <button
                className="dyn-btn"
                onClick={() => setIsPreviewMaximized(!isPreviewMaximized)}
                style={{
                  ...styles.iconBtn,
                  background: t.panel,
                  color: t.text,
                  border: `1px solid ${t.border}`,
                }}
                title={isPreviewMaximized ? "Minimize" : "Maximize"}
                aria-label={isPreviewMaximized ? "Minimize Preview" : "Maximize Preview"}
              >
                {isPreviewMaximized ? <MinimizeIcon /> : <MaximizeIcon />}
              </button>
            </div>
          </div>

          {/* ४ कोडिंग फॉरमॅट निवडण्यासाठी बार */}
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

          {!generatedHtml ? (
            <div style={{ ...styles.placeholder, color: t.muted }}>
              <div>
                <h3 style={{ color: t.text, marginBottom: "8px", fontSize: "17px" }}>
                  Ready to see your design live?
                </h3>
                <p style={{ margin: 0, fontSize: "13px" }}>
                  Draw boxes, text, or a wireframe on the canvas and click{" "}
                  <strong>"Convert Sketch to Website"</strong>.
                </p>
              </div>
            </div>
          ) : activeTab === "preview" ? (
            <div style={styles.previewWrapper}>
              <iframe
                title="Live Preview"
                srcDoc={generatedHtml}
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
            <pre style={styles.codeBlock}>{activeDisplayedCode}</pre>
          )}
        </div>
      </div>

      {/* तळाशी क्रेडिट फुटर */}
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
  drawBox: { display: "flex", flexDirection: "column", gap: "6px" },
  maximizedOverlay: { position: "fixed", inset: 0, zIndex: 999, padding: "14px 18px", display: "flex", flexDirection: "column", gap: "10px" },
  toolBar: { display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" },
  toolBtn: { flex: 1, padding: "6px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  toolActive: { flex: 1, padding: "6px 6px", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" },
  clearBtn: { flex: 1, padding: "6px 6px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" },
  iconBtn: { display: "flex", alignItems: "center", justifyContent: "center", padding: "6px", borderRadius: "6px", cursor: "pointer" },
  sliderRow: { display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" },

  canvasScrollNormal: { width: "100%", height: "225px", overflowY: "auto", overflowX: "hidden", background: "#e2e8f0", borderRadius: "8px" },
  canvasScrollMax: { width: "100%", flex: 1, overflowY: "auto", overflowX: "hidden", background: "#090d16", borderRadius: "10px", padding: "16px", display: "flex", justifyContent: "center", alignItems: "flex-start" },
  canvasFullNormal: { width: "100%", height: "auto", display: "block", background: "#ffffff", cursor: "crosshair", touchAction: "none" },
  canvasFullMax: { width: "100%", maxWidth: "1050px", height: "auto", display: "block", background: "#ffffff", borderRadius: "8px", boxShadow: "0 10px 30px rgba(0,0,0,0.6)", cursor: "crosshair", touchAction: "none" },

  maxFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: "8px", flexWrap: "wrap", gap: "8px" },
  dropZone: { borderRadius: "8px", padding: "10px", textAlign: "center" },
  sketchImg: { maxWidth: "100%", maxHeight: "180px", borderRadius: "6px" },
  label: { fontSize: "12px", fontWeight: "600" },
  input: { padding: "8px 10px", borderRadius: "7px", fontSize: "13px", outline: "none" },
  chipWrap: { display: "flex", flexWrap: "wrap", gap: "5px" },
  chip: { padding: "4px 9px", borderRadius: "99px", fontSize: "11px", cursor: "pointer" },
  chipActive: { padding: "4px 9px", border: "1px solid transparent", borderRadius: "99px", fontSize: "11px", fontWeight: "600", cursor: "pointer" },
  btnPrimary: { padding: "11px", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" },
  btnSecondary: { padding: "9px", background: "#059669", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" },
  refineBox: { padding: "9px", borderRadius: "8px", display: "flex", flexDirection: "column", gap: "6px" },
  refineBtn: { padding: "0 12px", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  rightPanel: { borderRadius: "12px", display: "flex", flexDirection: "column", overflow: "hidden" },
  previewMaximizedOverlay: { position: "fixed", inset: 0, zIndex: 1000, display: "flex", flexDirection: "column", overflow: "hidden" },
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
  codeBlock: { flex: 1, margin: 0, padding: "14px", overflow: "auto", fontSize: "12px", background: "#020617", color: "#38bdf8" },
  footer: { textAlign: "center", padding: "10px 16px", fontSize: "12px" },
};