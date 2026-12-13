import os
import io
import time
import base64
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
from google import genai
from groq import Groq

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Dual-AI Configuration (इथे तुझ्या दोन्ही API Keys टाक)
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
GROQ_KEY = os.environ.get("GROQ_API_KEY", "")

gemini_client = genai.Client(api_key=GEMINI_KEY.strip())
groq_client = Groq(api_key=GROQ_KEY.strip())


def clean_html(raw_text: str) -> str:
    code = raw_text.strip()
    if code.startswith("```"):
        code = code.split("\n", 1)[1]
    if code.endswith("```"):
        code = code.rsplit("\n", 1)[0]
    return code.strip()


def smart_offline_layout_generator(img: Image.Image, theme_note: str) -> str:
    """
    इंटरनेट नसेल तरीही स्केचमधील पिक्सेल घनता (Top, Middle, Bottom) आणि Theme वाचून
    डायनॅमिक वेबसाईट तयार करणारा Local Fallback Engine.
    """
    gray = ImageOps.grayscale(img).resize((100, 100))
    pixels = list(gray.getdata())

    # स्केचचे ३ भाग (Top Navbar/Hero, Middle Grid, Bottom Section) तपासून शाई (dark pixels) मोजणे
    top_ink = sum(1 for p in pixels[:3300] if p < 200)
    mid_ink = sum(1 for p in pixels[3300:6600] if p < 200)
    bot_ink = sum(1 for p in pixels[6600:] if p < 200)

    # थीमनुसार रंगसंगती निवडणे
    t = theme_note.lower()
    if "coffee" in t or "cafe" in t:
        bg, card, accent, title = "bg-amber-950", "bg-amber-900/60", "bg-amber-500 text-black", "Artisan Coffee & Roastery"
    elif "portfolio" in t:
        bg, card, accent, title = "bg-zinc-950", "bg-zinc-900", "bg-emerald-500 text-black", "Creative Developer Portfolio"
    elif "college" in t or "event" in t:
        bg, card, accent, title = "bg-blue-950", "bg-blue-900/60", "bg-sky-400 text-black", "Annual TechFest & Symposium"
    else:
        bg, card, accent, title = "bg-slate-950", "bg-slate-900", "bg-indigo-600 text-white", f"{theme_note}"

    nav_html = """
    <nav class="flex justify-between items-center px-8 py-5 border-b border-white/10">
      <span class="text-xl font-bold tracking-tight">SketchWeb AI</span>
      <div class="space-x-6 text-sm opacity-80">
        <a href="#">Home</a><a href="#">Explore</a><a href="#">Contact</a>
      </div>
    </nav>""" if top_ink > 30 else ""

    cards_count = 3 if mid_ink > 120 else (2 if mid_ink > 40 else 1)
    grid_cols = f"md:grid-cols-{cards_count}"
    cards_html = "".join([
        f"""<div class="{card} p-6 rounded-xl border border-white/10">
              <div class="h-32 rounded-lg bg-white/5 mb-4 flex items-center justify-center text-xs opacity-60">Wireframe Block #{i+1}</div>
              <h3 class="font-bold text-lg mb-2">Detected Section {i+1}</h3>
              <p class="text-sm opacity-75">Generated dynamically from your sketch layout density and selected theme.</p>
            </div>"""
        for i in range(cards_count)
    ])

    footer_html = """
    <footer class="border-t border-white/10 py-8 text-center text-sm opacity-60">
      Built with AI Sketch-to-Website Layout Engine
    </footer>""" if bot_ink > 30 else ""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <title>{title}</title>
</head>
<body class="{bg} text-white font-sans min-h-screen flex flex-col">
  {nav_html}
  <header class="max-w-4xl mx-auto text-center py-16 px-6">
    <span class="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-white/10">Layout Analyzed ({cards_count}-Column Grid)</span>
    <h1 class="text-4xl md:text-5xl font-extrabold mt-4 mb-4">{title}</h1>
    <p class="opacity-75 text-lg mb-8">Structured automatically from your drawn wireframe proportions.</p>
    <button class="{accent} px-6 py-3 rounded-lg font-semibold shadow-lg">Explore Now</button>
  </header>
  <section class="max-w-5xl mx-auto w-full grid {grid_cols} gap-6 px-6 pb-16 flex-1">
    {cards_html}
  </section>
  {footer_html}
</body>
</html>"""


def ask_dual_vision_llm(img: Image.Image, image_bytes: bytes, prompt: str):
    """Primary Gemini (with 503 retry) -> Secondary Groq Vision (qwen3.8-27b)"""
    gemini_models = ["gemini-3.5-flash-lite", "gemini-3-flash"]

    if GEMINI_KEY and "api key" not in GEMINI_KEY.lower():
        for model_name in gemini_models:
            try:
                response = gemini_client.models.generate_content(
                    model=model_name,
                    contents=[img, prompt]
                )
                if response.text and response.text.strip():
                    print(f"[✓] Processed successfully using Primary AI ({model_name})!")
                    return clean_html(response.text)
            except Exception as gemini_err:
                print(f"[!] {model_name} busy/error: {gemini_err}")
                time.sleep(1.2)  # तात्पुरता 503 लोड कमी होण्यासाठी १.२ सेकंद थांबणे

    if GROQ_KEY and "api key" not in GROQ_KEY.lower():
        try:
            print("[*] Auto-switching to Secondary AI (Groq Vision qwen/qwen3.8-27b)...")
            b64_img = base64.b64encode(image_bytes).decode("utf-8")
            chat = groq_client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64_img}"}},
                        ],
                    }
                ],
                model="qwen/qwen3.8-27b",
                temperature=0.2,
                max_tokens=4096,
            )
            output = chat.choices[0].message.content.strip()
            if output:
                print("[✓] Processed successfully using Secondary AI (Groq Vision)!")
                return clean_html(output)
        except Exception as groq_err:
            print(f"[!] Groq Vision failed: {groq_err}")

    return None


@app.post("/generate")
async def generate_website(
    file: UploadFile = File(...),
    theme_note: str = Form("Modern clean dark theme")
):
    image_bytes = await file.read()
    img = Image.open(io.BytesIO(image_bytes))

    prompt = (
        "You are an expert Frontend Developer. Convert this hand-drawn website wireframe sketch "
        "into a complete, single-file, responsive HTML document using Tailwind CSS CDN "
        "(<script src='https://cdn.tailwindcss.com'></script>). "
        f"Design style preference: {theme_note}. "
        "Use clean placeholder images from https://placehold.co/600x400 if image boxes exist. "
        "Return ONLY raw valid HTML starting with <!DOCTYPE html>. Do not wrap in markdown backticks."
    )

    generated_html = ask_dual_vision_llm(img, image_bytes, prompt)

    if generated_html:
        return {"html": generated_html, "mode": "ai_live"}

    print("[!] Cloud AIs unavailable. Running Local Smart Layout Engine.")
    smart_html = smart_offline_layout_generator(img, theme_note)
    return {"html": smart_html, "mode": "offline_demo"}