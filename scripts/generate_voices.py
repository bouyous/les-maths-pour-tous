"""
Génère les voix off ultra-naturelles, lentes et posées (spécial compréhension enfant / ULIS) :
- Voix Homme posée : fr-FR-RemyMultilingualNeural (rate=-14%)
- Voix Femme calme & discrète : fr-FR-VivienneMultilingualNeural (rate=-15%)
- Normalisation orale complète : plus jamais "2x" lu "deux ixe" -> "deux fois",
  fractions/symboles lus en vrai français, et vraie pause de 0,85s entre chaque phrase !
"""

import asyncio
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CURRICULUM_JS = ROOT / "js" / "data" / "curriculum.js"
AUDIO_DIR = ROOT / "audio"
BELOW_NORMAL = 0x00004000 if os.name == "nt" else 0

VOICES = {
    "remy": ("fr-FR-RemyMultilingualNeural", "-14%", "-2Hz"),
    "vivienne": ("fr-FR-VivienneMultilingualNeural", "-15%", "-1Hz"),
}

SENTENCE_PAUSE_SEC = 0.85


def clean_text_for_french_speech(text: str) -> str:
    """Convertit les abréviations et symboles mathématiques en vrai français parlé."""
    t = text.replace("\\'", "'")

    # Abréviations "2x plus", "3x plus" -> "2 fois plus", "3 fois plus"
    t = re.sub(r"\b(\d+)\s*[xX]\s+(plus|moins)\b", r"\1 fois \2", t)

    # Fractions courantes
    frac_map = {
        r"\b1/2\b": "un demi",
        r"\b1/3\b": "un tiers",
        r"\b2/3\b": "deux tiers",
        r"\b1/4\b": "un quart",
        r"\b2/4\b": "deux quarts",
        r"\b3/4\b": "trois quarts",
        r"\b7/4\b": "sept quarts",
        r"\b4/4\b": "quatre quarts",
        r"\b1/8\b": "un huitième",
        r"\b3/10\b": "trois dixièmes",
        r"\b5/6\b": "cinq sixièmes",
        r"\b9/12\b": "neuf douzièmes",
        r"\b10/12\b": "dix douzièmes",
        r"\b1/12\b": "un douzième",
        r"\b5/7\b": "cinq septièmes",
        r"\b7/5\b": "sept cinquièmes",
        r"\b14/15\b": "quatorze quinzièmes",
        r"\b18/24\b": "dix-huit vingt-quatrièmes",
        r"\b84/126\b": "quatre-vingt-quatre sur cent vingt-six",
    }
    for pat, repl in frac_map.items():
        t = re.sub(pat, repl, t)

    # Unités & exposants
    t = t.replace("cm²", "centimètres carrés").replace("m²", "mètres carrés")
    t = t.replace("cm³", "centimètres cubes").replace("dm³", "décimètres cubes")
    t = t.replace("km/h", "kilomètres par heure")
    t = re.sub(r"(\d+)h(\d+)", r"\1 heures \2", t)
    t = t.replace("10⁻³", "dix puissance moins trois").replace("10⁻⁴", "dix puissance moins quatre")
    t = t.replace("10⁵", "dix puissance cinq").replace("10⁴", "dix puissance quatre").replace("10³", "dix puissance trois")
    t = t.replace("10ᵃ⁺ᵇ", "dix puissance a plus b").replace("10ᵃ⁻ᵇ", "dix puissance a moins b")
    t = t.replace("10ᵃ", "dix puissance a").replace("10ᵇ", "dix puissance b")
    t = t.replace("²", " au carré").replace("³", " au cube")
    t = t.replace("√", "racine carrée de ").replace("π", " pi ")
    t = t.replace("⊥", " perpendiculaire à ").replace("//", " parallèle à ")
    t = t.replace("→", ". ").replace("⇔", ", c'est-à-dire, ").replace("•", ". ").replace("|", ". ")
    t = t.replace("×", " fois ").replace("÷", " divisé par ")
    t = t.replace("−", " moins ").replace("=", " égale ")
    t = t.replace("<", " est plus petit que ").replace(">", " est plus grand que ")
    t = t.replace("°", " degrés").replace("€", " euros").replace("%", " pour cent")
    t = t.replace("&", " et ").replace("(", ", ").replace(")", ", ")

    # Pause légère après chaque virgule ou deux-points (respiration naturelle)
    t = re.sub(r"\s*,\s*", ", ... ", t)
    t = re.sub(r"\s*:\s*", ", ... ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def split_sentences(text: str):
    raw = re.split(r"(?<=[.!?])\s+", text)
    return [s.strip() for s in raw if re.search(r"[A-Za-zÀ-ÿ0-9]{2,}", s)]


def extract_lessons_text():
    src = CURRICULUM_JS.read_text(encoding="utf-8")
    blocks = src.split("makeLesson({")[1:]
    lessons = []
    for b in blocks:
        m_id = re.search(r"id:\s*'([^']+)'", b)
        m_title = re.search(r"title:\s*'([^']+)'", b)
        m_conc = re.search(r"concrete:\s*'([^']+)'", b)
        m_pict = re.search(r"pictorial:\s*'([^']+)'", b)
        m_tip = re.search(r"neuroTip:\s*'([^']+)'", b)
        if m_id and m_title:
            parts = [m_title.group(1) + "."]
            if m_conc:
                parts.append(m_conc.group(1))
            if m_pict:
                parts.append(m_pict.group(1))
            if m_tip:
                parts.append(m_tip.group(1))
            clean = clean_text_for_french_speech(" ".join(parts))
            lessons.append((m_id.group(1), clean))
    return lessons


async def synth_lesson_with_pauses(sem, voice_key, voice_name, rate, pitch, lesson_id, text, force=False):
    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{lesson_id}.mp3"
    if not force and out_path.exists() and out_path.stat().st_size > 1500:
        return lesson_id
    sentences = split_sentences(text)
    if not sentences:
        sentences = [text]

    async with sem:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            seg_files = []
            for idx, sent in enumerate(sentences):
                seg = tmp / f"s_{idx}.mp3"
                for attempt in range(2):
                    try:
                        comm = edge_tts.Communicate(sent, voice_name, rate=rate, pitch=pitch)
                        await comm.save(str(seg))
                        break
                    except Exception:
                        await asyncio.sleep(0.4)
                if seg.exists() and seg.stat().st_size > 200:
                    seg_files.append(seg)
            if not seg_files:
                return lesson_id

            if len(seg_files) == 1:
                cmd = [
                    "ffmpeg", "-y", "-threads", "1", "-i", str(seg_files[0]),
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-b:a", "96k", str(out_path)
                ]
            else:
                cmd = ["ffmpeg", "-y", "-threads", "1"]
                filters = []
                concat_in = []
                for i, sf in enumerate(seg_files):
                    cmd += ["-i", str(sf)]
                    # Ajoute une vraie pause silencieuse de 0.85s après chaque phrase
                    if i < len(seg_files) - 1:
                        filters.append(f"[{i}:a]apad=pad_dur={SENTENCE_PAUSE_SEC},aformat=sample_rates=24000:channel_layouts=mono[a{i}]")
                    else:
                        filters.append(f"[{i}:a]aformat=sample_rates=24000:channel_layouts=mono[a{i}]")
                    concat_in.append(f"[a{i}]")
                fc = ";".join(filters) + f";{''.join(concat_in)}concat=n={len(seg_files)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[outa]"
                cmd += ["-filter_complex", fc, "-map", "[outa]", "-b:a", "96k", str(out_path)]

            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=BELOW_NORMAL)
    return lesson_id


async def main():
    lessons = extract_lessons_text()
    print(f"🎙️  Régénération calme avec pauses (0,85s) pour {len(lessons)} leçons (Rémy + Vivienne)...", flush=True)
    sem = asyncio.Semaphore(5)
    tasks = []
    for vkey, (vname, rate, pitch) in VOICES.items():
        for lid, text in lessons:
            tasks.append(synth_lesson_with_pauses(sem, vkey, vname, rate, pitch, lid, text))
    done = await asyncio.gather(*tasks)
    manifest = {
        "voices": {
            "remy": "Homme posé (Rémy)",
            "vivienne": "Femme calme (Vivienne)"
        },
        "lessons": [lid for lid, _ in lessons]
    }
    (AUDIO_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"✅ {len(done)} fichiers audio calmes et articulés générés dans audio/ !", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
