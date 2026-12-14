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

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
GROQ_KEY = os.environ.get("GROQ_API_KEY", "")

gemini_client = genai.Client(api_key=GEMINI_KEY.strip())
groq_client = Groq(api_key=GROQ_KEY.strip())


def clean_code(raw_text: str) -> str:
    code = raw_text.strip()
    if code.startswith("```"):
        code = code.split("\n", 1)[1]
    if code.endswith("```"):
        code = code.rsplit("\n", 1)[0]
    return code.strip()


def smart_offline_layout_generator(img: Image.Image, theme_note: str, primary_color: str) -> str:
    gray = ImageOps.grayscale(img).resize((100, 100))
    pixels = list(gray.getdata())

    top_ink = sum(1 for p in pixels[:3300] if p < 200)
    mid_ink = sum(1 for p in pixels[3300:6600] if p < 200)
    bot_ink = sum(1 for p in pixels[6600:] if p < 200)

    cards_count = 3 if mid_ink > 120 else (2 if mid_ink > 40 else 1)
    grid_cols = f"md:grid-cols-{cards_count}"
    cards_html = "".join([
        f"""<div class="bg-slate-900/90 p-6 rounded-2xl border border-white/10 hover:-translate-y-1 transition duration-300 shadow-lg">
              <div class="h-32 rounded-xl bg-white/5 mb-4 flex items-center justify-center text-xs text-slate-400">Section Preview #{i+1}</div>
              <h3 class="font-bold text-lg mb-2">Interactive Feature {i+1}</h3>
              <p class="text-sm text-slate-400 mb-4">Dynamically generated from your wireframe structure with interactive state.</p>
              <button onclick="openModal('Feature {i+1} Details', 'This interactive modal was generated automatically for Section {i+1}.')" style="background:{primary_color}" class="text-white text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition">Explore More</button>
            </div>"""
        for i in range(cards_count)
    ])

    nav_html = f"""
    <nav class="sticky top-0 z-40 backdrop-blur-md bg-slate-950/80 border-b border-white/10 px-6 py-4">
      <div class="max-w-6xl mx-auto flex justify-between items-center">
        <span class="text-xl font-extrabold tracking-tight" style="color:{primary_color}">BrandStudio</span>
        <div class="hidden md:flex space-x-6 text-sm text-slate-300">
          <a href="#home" class="hover:text-white">Home</a>
          <a href="#features" class="hover:text-white">Features</a>
          <a href="#contact" class="hover:text-white">Contact</a>
        </div>
        <button onclick="document.getElementById('mobileMenu').classList.toggle('hidden')" class="md:hidden px-3 py-1.5 rounded bg-white/10 text-sm">☰</button>
      </div>
      <div id="mobileMenu" class="hidden md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col space-y-2 text-sm text-slate-300">
        <a href="#home">Home</a><a href="#features">Features</a><a href="#contact">Contact</a>
      </div>
    </nav>""" if top_ink > 25 else ""

    footer_html = """
    <footer id="contact" class="border-t border-white/10 py-8 text-center text-sm text-slate-400 mt-auto">
      © 2026 Interactive Website • Generated from Wireframe Sketch
    </footer>""" if bot_ink > 20 else ""

    return f"""<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <title>{theme_note}</title>
</head>
<body class="bg-slate-950 text-white font-sans min-h-screen flex flex-col">
  {nav_html}
  <header id="home" class="max-w-4xl mx-auto text-center py-16 px-6">
    <span class="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 text-slate-300">Dynamic Layout ({cards_count}-Column)</span>
    <h1 class="text-4xl md:text-5xl font-extrabold mt-4 mb-4">{theme_note}</h1>
    <p class="text-slate-400 text-lg mb-8">Responsive, interactive web interface built directly from your sketch.</p>
    <div class="flex flex-wrap justify-center gap-4">
      <button onclick="openModal('Get Started', 'Welcome! Your interactive landing page is live and ready.')" style="background:{primary_color}" class="px-6 py-3 rounded-xl font-semibold shadow-lg hover:opacity-90 transition">Get Started</button>
      <a href="#features" class="px-6 py-3 rounded-xl font-semibold border border-white/15 hover:bg-white/5 transition">View Sections</a>
    </div>
  </header>
  <section id="features" class="max-w-6xl mx-auto w-full grid {grid_cols} gap-6 px-6 pb-16">
    {cards_html}
  </section>
  {footer_html}

  <!-- Interactive Modal -->
  <div id="infoModal" class="hidden fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
    <div class="bg-slate-900 border border-white/15 rounded-2xl max-w-md w-full p-6">
      <h3 id="modalTitle" class="text-xl font-bold mb-2">Title</h3>
      <p id="modalBody" class="text-slate-300 text-sm mb-6">Content</p>
      <button onclick="document.getElementById('infoModal').classList.add('hidden')" style="background:{primary_color}" class="w-full py-2.5 rounded-lg font-semibold">Close</button>
    </div>
  </div>
  <script>
    function openModal(title, body) {{
      document.getElementById('modalTitle').innerText = title;
      document.getElementById('modalBody').innerText = body;
      document.getElementById('infoModal').classList.remove('hidden');
    }}
  </script>
</body>
</html>"""


def ask_dual_llm(contents_gemini, messages_groq):
    gemini_models = ["gemini-3.5-flash-lite", "gemini-3-flash"]
    if GEMINI_KEY:
        for model_name in gemini_models:
            try:
                response = gemini_client.models.generate_content(
                    model=model_name,
                    contents=contents_gemini
                )
                if response.text and response.text.strip():
                    print(f"[✓] Success via Gemini ({model_name})")
                    return clean_code(response.text)
            except Exception as e:
                print(f"[!] Gemini ({model_name}) error: {e}")
                time.sleep(1.0)

    if GROQ_KEY:
        try:
            print("[*] Switching to Groq Vision/LLM...")
            chat = groq_client.chat.completions.create(
                messages=messages_groq,
                model="qwen/qwen3.8-27b",
                temperature=0.25,
                max_tokens=4096,
            )
            out = chat.choices[0].message.content.strip()
            if out:
                print("[✓] Success via Groq!")
                return clean_code(out)
        except Exception as e:
            print(f"[!] Groq error: {e}")

    return None


@app.post("/generate")
async def generate_website(
    file: UploadFile = File(...),
    theme_note: str = Form("Modern Dark SaaS"),
    primary_color: str = Form("#4f46e5"),
):
    image_bytes = await file.read()
    img = Image.open(io.BytesIO(image_bytes))
    b64_img = base64.b64encode(image_bytes).decode("utf-8")

    prompt = (
        "You are an expert Frontend Developer. Convert this hand-drawn website wireframe sketch "
        "into a complete, single-file, responsive AND interactive HTML document using Tailwind CSS CDN "
        "(<script src='https://cdn.tailwindcss.com'></script>). "
        f"Style/Theme: {theme_note}. Primary Accent Color: {primary_color}. "
        "CRITICAL: Make the website truly dynamic using clean inline vanilla <script>: "
        "include working mobile hamburger menu toggle, interactive modals/tabs/accordions, smooth scroll, "
        "and working form submission feedback alerts so every button feels alive. "
        "Use clean placeholder images from https://placehold.co/600x400 where image boxes exist. "
        "Return ONLY raw valid HTML starting with <!DOCTYPE html>. No markdown backticks."
    )

    groq_msgs = [{
        "role": "user",
        "content": [
            {"type": "text", "text": prompt},
            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64_img}"}},
        ],
    }]

    generated_html = ask_dual_llm([img, prompt], groq_msgs)
    if generated_html:
        return {"html": generated_html, "mode": "ai_live"}

    smart_html = smart_offline_layout_generator(img, theme_note, primary_color)
    return {"html": smart_html, "mode": "offline_demo"}


@app.post("/refine")
async def refine_website(
    current_html: str = Form(...),
    instruction: str = Form(...),
):
    prompt = (
        "You are an expert Frontend Developer. Modify the existing HTML/Tailwind website below "
        f"based on this user request: '{instruction}'. "
        "Keep all existing interactive JavaScript working and preserve the responsive layout. "
        "Return ONLY the complete updated raw valid HTML starting with <!DOCTYPE html>. No markdown backticks.\n\n"
        f"EXISTING HTML:\n{current_html}"
    )

    groq_msgs = [{"role": "user", "content": prompt}]
    updated_html = ask_dual_llm([prompt], groq_msgs)

    if updated_html:
        return {"html": updated_html, "mode": "ai_live"}
    return {"html": current_html, "mode": "unchanged"}


@app.post("/convert-format")
async def convert_format(
    current_html: str = Form(...),
    target_format: str = Form(...),
):
    if target_format == "html":
        return {"code": current_html, "filename": "index.html"}

    format_prompts = {
        "react": "Convert this HTML + Tailwind + JS webpage into a clean, single-file React functional component (`export default function App()`) using React useState hooks for interactivity. Return ONLY raw JSX code without markdown backticks.",
        "vanilla": "Convert this webpage into a clean single-file HTML5 document using standard semantic HTML, a `<style>` block with pure custom CSS (no Tailwind CDN), and a `<script>` block with vanilla JS. Return ONLY raw code without markdown backticks.",
        "php": "Convert this HTML webpage into a dynamic `index.php` template with PHP variables for site title, navigation items, and dynamic year (`<?php echo date('Y'); ?>`) plus working PHP form handling block at the top. Return ONLY raw PHP/HTML code without markdown backticks.",
    }

    prompt = f"{format_prompts.get(target_format, format_prompts['react'])}\n\nSOURCE HTML:\n{current_html}"
    groq_msgs = [{"role": "user", "content": prompt}]
    converted = ask_dual_llm([prompt], groq_msgs)

    ext_map = {"react": "App.jsx", "vanilla": "index_vanilla.html", "php": "index.php"}
    return {
        "code": converted if converted else current_html,
        "filename": ext_map.get(target_format, "index.html"),
    }