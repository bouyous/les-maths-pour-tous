"""
Génère les voix off ultra-naturelles (style ChatGPT / Gemini) pour toutes les leçons :
- Voix Homme posée : fr-FR-RemyMultilingualNeural
- Voix Femme calme & discrète : fr-FR-VivienneMultilingualNeural
100 % gratuit via edge-tts, ultra-léger (~50 Ko/leçon) pour GitHub Pages.
"""

import asyncio
import json
import re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CURRICULUM_JS = ROOT / "js" / "data" / "curriculum.js"
AUDIO_DIR = ROOT / "audio"

VOICES = {
    "remy": ("fr-FR-RemyMultilingualNeural", "-5%", "-2Hz"),
    "vivienne": ("fr-FR-VivienneMultilingualNeural", "-6%", "-1Hz"),
}


def extract_lessons_text():
    src = CURRICULUM_JS.read_text(encoding="utf-8")
    # Split by makeLesson({ blocks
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
            text = " ".join(parts).replace("\\'", "'")
            lessons.append((m_id.group(1), text))
    return lessons


async def synth_one(sem, voice_key, voice_name, rate, pitch, lesson_id, text):
    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{lesson_id}.mp3"
    if out_path.exists() and out_path.stat().st_size > 1000:
        return lesson_id
    async with sem:
        comm = edge_tts.Communicate(text, voice_name, rate=rate, pitch=pitch)
        await comm.save(str(out_path))
    return lesson_id


async def main():
    lessons = extract_lessons_text()
    print(f"🎙️  Génération des voix naturelles pour {len(lessons)} leçons (Rémy + Vivienne)...", flush=True)
    sem = asyncio.Semaphore(6)
    tasks = []
    for vkey, (vname, rate, pitch) in VOICES.items():
        for lid, text in lessons:
            tasks.append(synth_one(sem, vkey, vname, rate, pitch, lid, text))
    done = await asyncio.gather(*tasks)
    manifest = {
        "voices": {
            "remy": "Homme posé (Rémy)",
            "vivienne": "Femme calme (Vivienne)"
        },
        "lessons": [lid for lid, _ in lessons]
    }
    (AUDIO_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"✅ {len(done)} fichiers audio neuraux générés dans audio/ !", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
