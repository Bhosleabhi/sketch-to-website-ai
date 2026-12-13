import { useState, useRef, useEffect } from "react";

const QUICK_THEMES = [
  "Modern Dark SaaS",
  "Minimalist Portfolio",
  "Cozy Coffee Shop",
  "Tech Startup Landing",
  "College Event Portal",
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
  const [inputMode, setInputMode] = useState("draw"); // "draw" | "upload"
  const [file, setFile] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [themeNote, setThemeNote] = useState("Modern Dark SaaS");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [activeTab, setActiveTab] = useState("preview"); // "preview" | "code"
  const [deviceView, setDeviceView] = useState("desktop"); // "desktop" | "mobile"
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Canvas & Preview Maximize States
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pen"); // "pen" | "eraser"
  const [brushSize, setBrushSize] = useState(4);
  const [isMaximized, setIsMaximized] = useState(false); // Draw Canvas Maximize
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false); // Live Preview Maximize
  const [history, setHistory] = useState([]);

  // कॅनव्हास पांढऱ्या बॅकग्राउंडसह इनिशियलाइज करणे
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

  // Esc की दाबल्यावर Draw किंवा Preview दोन्ही Minimize करणे
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isMaximized) setIsMaximized(false);
        if (isPreviewMaximized) setIsPreviewMaximized(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMaximized, isPreviewMaximized]);

  // Ctrl+V ने थेट इमेज पेस्ट करण्याची सोय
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
          showToast("क्लिपबोर्डवरून इमेज पेस्ट झाली!");
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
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

  const startDrawing = (e) => {
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    if (e.touches) e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext("2d");

    ctx.lineWidth = tool === "eraser" ? brushSize * 5 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : "#0f172a";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-15), snap]);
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

  const sendToBackend = async (imageBlob, filename) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", imageBlob, filename);
    formData.append("theme_note", themeNote);

    // Local PC (.bat) आणि Live Vercel दोन्हीकडे चालण्यासाठी ऑटो-URL
    const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setGeneratedHtml(data.html);
      setActiveTab("preview");
      setIsMaximized(false);
      showToast(
        data.mode === "ai_live"
          ? "AI ने तुमचे स्केच लाईव्ह वेबसाईटमध्ये बदलले!"
          : "Smart Layout वेबसाईट तयार झाली!"
      );
    } catch (err) {
      showToast("Backend सर्व्हर चालू आहे का ते तपासा.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (inputMode === "upload") {
      if (!file) {
        showToast("कृपया आधी स्केचचा फोटो निवडा!");
        return;
      }
      sendToBackend(file, file.name);
    } else {
      canvasRef.current.toBlob((blob) => {
        if (blob) sendToBackend(blob, "drawn_sketch.png");
      }, "image/png");
    }
  };

  const handleCopyCode = () => {
    if (!generatedHtml) return;
    navigator.clipboard.writeText(generatedHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "index.html";
    link.click();
    showToast("index.html डाऊनलोड झाली!");
  };

  return (
    <div style={styles.page}>
      {/* Top Navbar */}
      <header style={styles.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h2 style={{ margin: 0, fontSize: "19px" }}>AI Sketch-to-Website</h2>
          <span style={styles.badge}>Wireframe → Live Code</span>
        </div>
        {statusMsg && <span style={styles.toast}>{statusMsg}</span>}
      </header>

      <div style={styles.container}>
        {/* डावी बाजू: Controls */}
        <div style={styles.leftPanel}>
          <div style={styles.modeSwitch}>
            <button
              onClick={() => setInputMode("draw")}
              style={inputMode === "draw" ? styles.modeActive : styles.modeBtn}
            >
              Draw Sketch
            </button>
            <button
              onClick={() => {
                setInputMode("upload");
                setIsMaximized(false);
              }}
              style={inputMode === "upload" ? styles.modeActive : styles.modeBtn}
            >
              Upload Photo
            </button>
          </div>

          {inputMode === "draw" ? (
            <div style={isMaximized ? styles.maximizedOverlay : styles.drawBox}>
              {/* Toolbar */}
              <div style={styles.toolBar}>
                <button
                  onClick={() => setTool("pen")}
                  style={tool === "pen" ? styles.toolActive : styles.toolBtn}
                >
                  Pen
                </button>
                <button
                  onClick={() => setTool("eraser")}
                  style={tool === "eraser" ? styles.toolActive : styles.toolBtn}
                >
                  Eraser
                </button>
                <button
                  onClick={handleUndo}
                  disabled={history.length <= 1}
                  style={{
                    ...styles.toolBtn,
                    opacity: history.length <= 1 ? 0.45 : 1,
                  }}
                >
                  Undo
                </button>
                <button onClick={clearCanvas} style={styles.clearBtn}>
                  Clear
                </button>
                <button
                  onClick={() => setIsMaximized(!isMaximized)}
                  style={styles.maxBtn}
                  title={isMaximized ? "Minimize Canvas" : "Maximize Canvas"}
                >
                  {isMaximized ? "Minimize" : "Maximize"}
                </button>
              </div>

              {/* Brush Size Slider */}
              <div style={styles.sliderRow}>
                <span>Size: {brushSize}px</span>
                <input
                  type="range"
                  min="2"
                  max="12"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  style={{ flex: 1, cursor: "pointer" }}
                />
              </div>

              <canvas
                ref={canvasRef}
                width={900}
                height={650}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                style={isMaximized ? styles.canvasMaximized : styles.canvas}
              />

              {isMaximized ? (
                <div style={styles.maxFooter}>
                  <span style={{ color: "#cbd5e1", fontSize: "13px" }}>
                    Esc दाबून किंवा Minimize बटणाने पुन्हा लहान करा
                  </span>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button onClick={() => setIsMaximized(false)} style={styles.toolBtn}>
                      Minimize
                    </button>
                    <button onClick={handleGenerate} disabled={loading} style={styles.btnPrimary}>
                      {loading ? "Generating..." : "Convert Sketch to Website"}
                    </button>
                  </div>
                </div>
              ) : (
                <small style={{ color: "#94a3b8", fontSize: "11px" }}>
                  टिप: वर बॉक्स (Navbar), मध्ये कार्ड्स व बटणे काढा; मोठ्या स्क्रीनसाठी Maximize दाबा.
                </small>
              )}
            </div>
          ) : (
            /* Drag & Drop Upload Box */
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                loadSelectedFile(e.dataTransfer.files[0]);
              }}
              style={styles.dropZone}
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
                  <div style={{ padding: "24px 10px", color: "#94a3b8", fontSize: "13px" }}>
                    <strong>फोटो निवडण्यासाठी क्लिक करा</strong>
                    <br />
                    किंवा इथे Drag & Drop / <code>Ctrl + V</code> पेस्ट करा
                  </div>
                )}
              </label>
            </div>
          )}

          {/* Theme Selection + Quick Chips */}
          <label style={styles.label}>Website Style / Theme</label>
          <input
            type="text"
            value={themeNote}
            onChange={(e) => setThemeNote(e.target.value)}
            placeholder="तुमची आवडती थीम लिहा..."
            style={styles.input}
          />
          <div style={styles.chipWrap}>
            {QUICK_THEMES.map((item) => (
              <button
                key={item}
                onClick={() => setThemeNote(item)}
                style={themeNote === item ? styles.chipActive : styles.chip}
              >
                {item}
              </button>
            ))}
          </div>

          <button onClick={handleGenerate} disabled={loading} style={styles.btnPrimary}>
            {loading ? "Generating Website..." : "Convert Sketch to Website"}
          </button>

          {generatedHtml && (
            <button onClick={handleDownload} style={styles.btnSecondary}>
              Download index.html
            </button>
          )}
        </div>

        {/* उजवी बाजू: Live Preview & Code (Maximize/Minimize Icon सपोर्टसह) */}
        <div style={isPreviewMaximized ? styles.previewMaximizedOverlay : styles.rightPanel}>
          <div style={styles.tabBar}>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setActiveTab("preview")}
                style={activeTab === "preview" ? styles.tabActive : styles.tab}
              >
                Live Website Preview
              </button>
              <button
                onClick={() => setActiveTab("code")}
                style={activeTab === "code" ? styles.tabActive : styles.tab}
              >
                HTML Code
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {generatedHtml && (
                <>
                  {activeTab === "preview" ? (
                    <>
                      <button
                        onClick={() => setDeviceView("desktop")}
                        style={deviceView === "desktop" ? styles.miniActive : styles.miniBtn}
                      >
                        Desktop
                      </button>
                      <button
                        onClick={() => setDeviceView("mobile")}
                        style={deviceView === "mobile" ? styles.miniActive : styles.miniBtn}
                      >
                        Mobile
                      </button>
                    </>
                  ) : (
                    <button onClick={handleCopyCode} style={styles.miniActive}>
                      {copied ? "Copied!" : "Copy Code"}
                    </button>
                  )}
                </>
              )}

              {/* फक्त Logo असलेले Maximize / Minimize आयकॉन बटण */}
              <button
                onClick={() => setIsPreviewMaximized(!isPreviewMaximized)}
                style={styles.iconBtn}
                title={isPreviewMaximized ? "Minimize" : "Maximize"}
                aria-label={isPreviewMaximized ? "Minimize Preview" : "Maximize Preview"}
              >
                {isPreviewMaximized ? <MinimizeIcon /> : <MaximizeIcon />}
              </button>
            </div>
          </div>

          {!generatedHtml ? (
            <div style={styles.placeholder}>
              <div>
                <h3 style={{ color: "#e2e8f0", marginBottom: "8px" }}>
                  तुमचे डिझाईन लाईव्ह पाहण्यासाठी तयार आहात?
                </h3>
                <p style={{ margin: 0, fontSize: "14px" }}>
                  डावीकडे कॅनव्हासवर साधा आराखडा काढा (किंवा फोटो पेस्ट करा) आणि{" "}
                  <strong>"Convert Sketch to Website"</strong> दाबा.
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
                  width: deviceView === "mobile" ? "390px" : "100%",
                  borderRadius: deviceView === "mobile" ? "16px" : "0",
                  boxShadow: deviceView === "mobile" ? "0 10px 30px rgba(0,0,0,0.5)" : "none",
                }}
              />
            </div>
          ) : (
            <pre style={styles.codeBlock}>{generatedHtml}</pre>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 24px", background: "#1e293b", borderBottom: "1px solid #334155" },
  badge: { background: "#4f46e5", padding: "3px 10px", borderRadius: "6px", fontSize: "12px" },
  toast: { background: "#059669", color: "#fff", padding: "5px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: "500" },
  container: { display: "grid", gridTemplateColumns: "380px 1fr", gap: "16px", padding: "16px", height: "calc(100vh - 58px)" },
  leftPanel: { background: "#1e293b", padding: "16px", borderRadius: "10px", display: "flex", flexDirection: "column", gap: "10px", overflowY: "auto" },
  modeSwitch: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", background: "#0f172a", padding: "4px", borderRadius: "8px" },
  modeBtn: { padding: "8px", background: "transparent", color: "#94a3b8", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" },
  modeActive: { padding: "8px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" },
  drawBox: { display: "flex", flexDirection: "column", gap: "6px" },
  maximizedOverlay: { position: "fixed", inset: 0, zIndex: 999, background: "#0f172a", padding: "16px 24px", display: "flex", flexDirection: "column", gap: "10px" },
  toolBar: { display: "flex", gap: "5px" },
  toolBtn: { flex: 1, padding: "7px 8px", background: "#334155", color: "#cbd5e1", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  toolActive: { flex: 1, padding: "7px 8px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" },
  clearBtn: { flex: 1, padding: "7px 8px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  maxBtn: { flex: 1.2, padding: "7px 8px", background: "#8b5cf6", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" },
  sliderRow: { display: "flex", alignItems: "center", gap: "10px", fontSize: "12px", color: "#94a3b8" },
  canvas: { width: "100%", height: "215px", background: "#ffffff", borderRadius: "8px", cursor: "crosshair", touchAction: "none" },
  canvasMaximized: { width: "100%", flex: 1, background: "#ffffff", borderRadius: "10px", cursor: "crosshair", touchAction: "none", border: "2px solid #4f46e5" },
  maxFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1e293b", padding: "10px 16px", borderRadius: "8px" },
  dropZone: { border: "2px dashed #475569", borderRadius: "8px", padding: "10px", textAlign: "center", background: "#0f172a" },
  sketchImg: { maxWidth: "100%", maxHeight: "190px", borderRadius: "6px" },
  label: { fontSize: "13px", color: "#cbd5e1", marginTop: "2px" },
  input: { padding: "9px 10px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff", fontSize: "13px" },
  chipWrap: { display: "flex", flexWrap: "wrap", gap: "6px" },
  chip: { padding: "4px 8px", background: "#0f172a", color: "#94a3b8", border: "1px solid #334155", borderRadius: "12px", fontSize: "11px", cursor: "pointer" },
  chipActive: { padding: "4px 8px", background: "#312e81", color: "#c7d2fe", border: "1px solid #6366f1", borderRadius: "12px", fontSize: "11px", cursor: "pointer" },
  btnPrimary: { padding: "12px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", marginTop: "4px" },
  btnSecondary: { padding: "10px", background: "#059669", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" },
  rightPanel: { background: "#1e293b", borderRadius: "10px", display: "flex", flexDirection: "column", overflow: "hidden" },
  previewMaximizedOverlay: { position: "fixed", inset: 0, zIndex: 1000, background: "#1e293b", display: "flex", flexDirection: "column", overflow: "hidden" },
  tabBar: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "8px 12px" },
  tab: { padding: "7px 12px", background: "transparent", color: "#94a3b8", border: "none", cursor: "pointer", fontSize: "13px" },
  tabActive: { padding: "7px 12px", background: "#334155", color: "#fff", borderRadius: "6px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  miniBtn: { padding: "5px 10px", background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: "5px", cursor: "pointer", fontSize: "12px" },
  miniActive: { padding: "5px 10px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  iconBtn: { display: "flex", alignItems: "center", justifyContent: "center", padding: "6px", background: "#334155", color: "#f8fafc", border: "1px solid #475569", borderRadius: "6px", cursor: "pointer" },
  placeholder: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", padding: "24px", textAlign: "center" },
  previewWrapper: { flex: 1, display: "flex", justifyContent: "center", background: "#090d16", overflow: "auto" },
  iframe: { height: "100%", border: "none", background: "#fff", transition: "width 0.25s ease" },
  codeBlock: { flex: 1, margin: 0, padding: "16px", overflow: "auto", fontSize: "13px", background: "#020617", color: "#38bdf8" },
};