import os
import io
import json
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


def smart_offline_layout_generator(
    img: Image.Image,
    theme_note: str,
    primary_color: str,
    website_type: str,
    fidelity_mode: str,
    with_db: bool,
) -> tuple[str, str]:
    gray = ImageOps.grayscale(img).resize((100, 100))
    pixels = list(gray.getdata())

    mid_ink = sum(1 for p in pixels[3300:6600] if p < 200)
    cards_count = 3 if mid_ink > 120 else (2 if mid_ink > 40 else 1)

    shape_style = (
        "clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); padding: 4.5rem 2rem;"
        if fidelity_mode == "exact"
        else "border-radius: 1.25rem; padding: 2rem;"
    )

    db_form_html = (
        f"""
        <section id="db-form" class="max-w-lg mx-auto my-10 p-6 rounded-2xl bg-slate-900 border border-white/15">
          <h2 class="text-xl font-bold mb-1">Database Connected Form</h2>
          <p class="text-xs text-slate-400 mb-4">Auto-wired to SQL / Supabase schema</p>
          <form onsubmit="handleDbSubmit(event)" class="space-y-3">
            <input name="full_name" required placeholder="Full Name" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/15 text-sm" />
            <input name="email" type="email" required placeholder="Email Address" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/15 text-sm" />
            <button type="submit" style="background:{primary_color}" class="w-full py-2.5 rounded-lg font-semibold text-sm">Save Record</button>
          </form>
          <p id="dbStatus" class="text-xs text-emerald-400 mt-3 hidden"></p>
        </section>
        """
        if with_db
        else ""
    )

    html_out = f"""<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="{theme_note} - {website_type}" />
  <script src="https://cdn.tailwindcss.com"></script>
  <title>{theme_note}</title>
</head>
<body class="bg-slate-950 text-white font-sans min-h-screen flex flex-col">
  <nav class="sticky top-0 z-40 backdrop-blur-md bg-slate-950/85 border-b border-white/10 px-6 py-4">
    <div class="max-w-6xl mx-auto flex justify-between items-center">
      <span class="text-xl font-extrabold" style="color:{primary_color}">{theme_note}</span>
      <div class="hidden md:flex space-x-6 text-sm text-slate-300">
        <a href="#home" class="hover:text-white">Home</a>
        <a href="#sections" class="hover:text-white">Sections</a>
        <a href="#contact" class="hover:text-white">Contact</a>
      </div>
      <button onclick="document.getElementById('mMenu').classList.toggle('hidden')" class="md:hidden px-3 py-1 rounded bg-white/10">☰</button>
    </div>
    <div id="mMenu" class="hidden md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col space-y-2 text-sm">
      <a href="#home">Home</a><a href="#sections">Sections</a><a href="#contact">Contact</a>
    </div>
  </nav>

  <header id="home" class="max-w-4xl mx-auto text-center py-14 px-6">
    <span class="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 text-slate-300">{website_type} • {fidelity_mode.upper()}</span>
    <h1 class="text-4xl md:text-5xl font-extrabold mt-4 mb-4">{theme_note}</h1>
    <p class="text-slate-400 text-base mb-8">Generated directly from your wireframe sketch.</p>
    <button onclick="openModal('Welcome', 'Interactive preview is live!')" style="background:{primary_color}" class="px-6 py-3 rounded-xl font-semibold shadow-lg">Get Started</button>
  </header>

  <section id="sections" class="max-w-6xl mx-auto w-full grid md:grid-cols-{cards_count} gap-6 px-6 pb-12">
    {"".join([f'''
    <div style="{shape_style}" class="bg-slate-900 border border-white/10 text-center flex flex-col justify-center items-center">
      <h3 class="font-bold text-lg mb-2">Module {i+1}</h3>
      <p class="text-sm text-slate-400 mb-4">Structured wireframe section #{i+1}</p>
      <button onclick="openModal('Module {i+1}', 'Interactive details for Module {i+1}.')" style="background:{primary_color}" class="px-4 py-2 rounded-lg text-xs font-semibold">Open Details</button>
    </div>''' for i in range(cards_count)])}
  </section>

  {db_form_html}

  <footer id="contact" class="border-t border-white/10 py-6 text-center text-xs text-slate-400 mt-auto">
    © 2026 {theme_note} • Generated by AI Sketch-to-Website
  </footer>

  <div id="infoModal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="bg-slate-900 border border-white/15 rounded-2xl max-w-md w-full p-6">
      <h3 id="modalTitle" class="text-lg font-bold mb-2">Title</h3>
      <p id="modalBody" class="text-slate-300 text-sm mb-5">Body</p>
      <button onclick="document.getElementById('infoModal').classList.add('hidden')" style="background:{primary_color}" class="w-full py-2 rounded-lg font-semibold text-sm">Close</button>
    </div>
  </div>

  <script>
    function openModal(t, b) {{
      document.getElementById('modalTitle').innerText = t;
      document.getElementById('modalBody').innerText = b;
      document.getElementById('infoModal').classList.remove('hidden');
    }}
    function handleDbSubmit(e) {{
      e.preventDefault();
      const st = document.getElementById('dbStatus');
      if (st) {{
        st.innerText = '✓ Record validated & ready for SQL / Supabase endpoint!';
        st.classList.remove('hidden');
      }}
    }}
  </script>
</body>
</html>"""

    db_out = ""
    if with_db:
        db_out = f"""-- ==========================================
-- AUTO-GENERATED DATABASE SCHEMA & CONNECTORS
-- Project: {theme_note} ({website_type})
-- ==========================================

-- 1. OFFLINE MYSQL / POSTGRESQL SCHEMA (schema.sql)
CREATE DATABASE IF NOT EXISTS app_database;
USE app_database;

CREATE TABLE IF NOT EXISTS website_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ONLINE SUPABASE (PostgreSQL + JS Client)
-- Run in Supabase SQL Editor:
-- CREATE TABLE public.website_records (
--   id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
--   full_name TEXT NOT NULL,
--   email TEXT NOT NULL,
--   created_at TIMESTAMPTZ DEFAULT NOW()
-- );

/* --- supabaseClient.js ---
import {{ createClient }} from '@supabase/supabase-js';
export const supabase = createClient('YOUR_SUPABASE_URL', 'YOUR_SUPABASE_ANON_KEY');

export async function insertRecord(payload) {{
  const {{ data, error }} = await supabase.from('website_records').insert([payload]).select();
  if (error) throw error;
  return data;
}}
*/
"""
    return html_out, db_out


def ask_dual_llm(contents_gemini, messages_groq):
    gemini_models = ["gemini-3.5-flash-lite", "gemini-3-flash"]
    if GEMINI_KEY:
        for model_name in gemini_models:
            try:
                response = gemini_client.models.generate_content(
                    model=model_name,
                    contents=contents_gemini,
                )
                if response.text and response.text.strip():
                    print(f"[✓] Success via Gemini ({model_name})")
                    return clean_code(response.text)
            except Exception as e:
                print(f"[!] Gemini ({model_name}) error: {e}")
                time.sleep(0.8)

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
    website_type: str = Form("Dynamic / Interactive"),
    fidelity_mode: str = Form("pro"),  # "exact" | "pro"
    with_db: str = Form("false"),     # "true" | "false"
):
    image_bytes = await file.read()
    img = Image.open(io.BytesIO(image_bytes))
    b64_img = base64.b64encode(image_bytes).decode("utf-8")
    db_enabled = with_db.lower() == "true"

    if fidelity_mode == "exact":
        fidelity_instruction = (
            "CRITICAL STRICT SHAPE FIDELITY MODE ('As-Is Exact Shape'): "
            "Reproduce the EXACT geometric shapes, custom outlines (e.g., if the user drew a Star, Circle, Diamond, Heart, Hexagon, or asymmetric container with login inputs or buttons inside it), "
            "and exact spatial placement from the sketch! Use CSS `clip-path: polygon(...)`, custom SVG wrappers, or exact circular/custom borders so the rendered UI keeps the exact drawn silhouette."
        )
    else:
        fidelity_instruction = (
            "HIGH-LEVEL PRO UPGRADE MODE: "
            "Transform the sketch structure into a polished, agency-grade modern web UI with glassmorphism, "
            "clean typography, subtle gradients, hover micro-interactions, and responsive spacing."
        )

    if db_enabled:
        db_instruction = (
            "DATABASE CONNECTIVITY ENABLED: "
            "1) Inspect every form, login box, product card, or table in the sketch and wire them to working JavaScript handlers (`handleFormSubmit(event)`) that validate inputs and send JSON payloads to `/api/records` (with clean local preview fallback confirmation). "
            "2) Also generate a complete matching database bundle containing: (a) Offline MySQL/PostgreSQL `CREATE TABLE` SQL schema, (b) Online Supabase SQL + `@supabase/supabase-js` client helper code, and (c) PHP PDO MySQL connection snippet matching the exact fields in the UI. "
            "Return your response strictly separated by the exact marker `===DB_CODE_SPLIT===` with the full HTML first and the complete Database SQL/Supabase/PHP code second."
        )
    else:
        db_instruction = (
            "NO DATABASE REQUIRED: Return ONLY the complete raw valid HTML starting with <!DOCTYPE html>. No markdown backticks."
        )

    prompt = (
        "You are an expert Full-Stack Web Architect. Convert this wireframe sketch into a responsive single-file HTML document "
        "using Tailwind CSS CDN (<script src='https://cdn.tailwindcss.com'></script>). "
        f"Website Category/Behavior: {website_type}. Visual Style/Theme: {theme_note}. Primary Accent Color: {primary_color}. "
        f"{fidelity_instruction} "
        "Include clean SEO meta tags (<title>, meta description), accessible alt attributes, mobile hamburger menu toggle, "
        "and interactive modals/tabs via inline <script>. Use https://placehold.co/600x400 for image placeholders. "
        f"{db_instruction}"
    )

    groq_msgs = [{
        "role": "user",
        "content": [
            {"type": "text", "text": prompt},
            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64_img}"}},
        ],
    }]

    raw_output = ask_dual_llm([img, prompt], groq_msgs)
    if raw_output:
        if db_enabled and "===DB_CODE_SPLIT===" in raw_output:
            parts = raw_output.split("===DB_CODE_SPLIT===", 1)
            return {
                "html": clean_code(parts[0]),
                "db_code": clean_code(parts[1]),
                "mode": "ai_live",
            }
        elif db_enabled:
            _, fallback_db = smart_offline_layout_generator(
                img, theme_note, primary_color, website_type, fidelity_mode, True
            )
            return {"html": clean_code(raw_output), "db_code": fallback_db, "mode": "ai_live"}
        return {"html": clean_code(raw_output), "db_code": "", "mode": "ai_live"}

    offline_html, offline_db = smart_offline_layout_generator(
        img, theme_note, primary_color, website_type, fidelity_mode, db_enabled
    )
    return {"html": offline_html, "db_code": offline_db, "mode": "offline_demo"}


@app.post("/refine")
async def refine_website(
    current_html: str = Form(...),
    instruction: str = Form(...),
):
    prompt = (
        "You are an expert Frontend Developer. Modify the existing HTML/Tailwind website below "
        f"based on this instruction: '{instruction}'. "
        "Preserve all existing interactive JavaScript, SEO tags, and responsive layout. "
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
        "php": "Convert this HTML webpage into a dynamic `index.php` template with PHP variables, dynamic year (`<?php echo date('Y'); ?>`), and working PHP MySQL PDO form submission handling at the top. Return ONLY raw PHP/HTML code without markdown backticks.",
    }

    prompt = f"{format_prompts.get(target_format, format_prompts['react'])}\n\nSOURCE HTML:\n{current_html}"
    groq_msgs = [{"role": "user", "content": prompt}]
    converted = ask_dual_llm([prompt], groq_msgs)

    ext_map = {"react": "App.jsx", "vanilla": "index_vanilla.html", "php": "index.php"}
    return {
        "code": converted if converted else current_html,
        "filename": ext_map.get(target_format, "index.html"),
    }