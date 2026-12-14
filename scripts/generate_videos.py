"""
Générateur local de mini-cours vidéo MP4 (15-25s) — 100 % GRATUIT (Python + Pillow + edge-tts + FFmpeg)
- Priorité CPU basse (BELOW_NORMAL_PRIORITY_CLASS) + FFmpeg limité à 2 threads.
- Pause instantanée : créez le fichier `videos/.pause` (ou double-cliquez sur PAUSE_VIDEOS.bat)
  pour mettre en pause en < 0.3s et libérer 100 % des performances du PC.
- Reprise automatique : supprimez `videos/.pause` (ou double-cliquez sur REPRENDRE_VIDEOS.bat).
- Ne regénère jamais les vidéos déjà terminées (reprise intelligente via videos/manifest.json).
"""

import argparse
import asyncio
import json
import math
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

try:
    import edge_tts
    HAS_EDGE_TTS = True
except ImportError:
    HAS_EDGE_TTS = False

ROOT = Path(__file__).resolve().parent.parent
VIDEOS_DIR = ROOT / "videos"
PAUSE_FILE = VIDEOS_DIR / ".pause"
MANIFEST_FILE = VIDEOS_DIR / "manifest.json"

W, H = 1280, 720
FPS = 24
VOICES = {
    "remy": ("fr-FR-RemyMultilingualNeural", "-14%", "-2Hz"),
    "vivienne": ("fr-FR-VivienneMultilingualNeural", "-15%", "-1Hz"),
}
BELOW_NORMAL_PRIORITY = 0x00004000 if os.name == "nt" else 0


# ==============================================================================
# Scénarios vidéo complets (CP -> 3ème)
# ==============================================================================
VIDEO_LESSONS = [
    # --- PRIORITÉ 4ÈME (les 4 piliers les plus importants en 4ème ULIS) ---
    {
        "id": "4e-equations-balance",
        "grade": "4ème",
        "color": "#4f46e5",
        "title": "Les Équations : la Balance Magique",
        "scenes": [
            {"caption": "Résoudre 2x + 3 = 11 : imagine une balance en équilibre !",
             "voice": "Résoudre deux x plus trois égale onze, c'est simplement garder une balance en équilibre parfait.",
             "visual": "balance", "step": 0},
            {"caption": "Étape 1 : enlève 3 à gauche ET 3 à droite → 2x = 8.",
             "voice": "On veut les boîtes x toutes seules. On enlève trois de chaque côté : il reste deux x égale huit.",
             "visual": "balance", "step": 1},
            {"caption": "Étape 2 : divise par 2 des deux côtés → x = 4 !",
             "voice": "Deux boîtes pèsent huit, donc une boîte pèse la moitié. On divise par deux : x égale quatre !",
             "visual": "balance", "step": 2},
            {"caption": "Vérification : 2 × 4 + 3 = 11. Balance équilibrée !",
             "voice": "Vérifions : deux fois quatre plus trois égale onze. Tu es sûr à cent pour cent d'avoir juste !",
             "visual": "balance", "step": 3},
        ],
    },
    {
        "id": "4e-pythagore",
        "grade": "4ème",
        "color": "#4f46e5",
        "title": "Pythagore : les 3 Carrés d'Eau",
        "scenes": [
            {"caption": "Dans un triangle rectangle, colle un carré sur chaque côté !",
             "voice": "Voici le secret de Pythagore : dans un triangle rectangle, dessine un carré sur chaque côté.",
             "visual": "pythagore", "step": 0},
            {"caption": "Petit carré : 3 × 3 = 9. Moyen carré : 4 × 4 = 16.",
             "voice": "Le petit carré fait trois fois trois égale neuf. Le moyen carré fait quatre fois quatre égale seize.",
             "visual": "pythagore", "step": 1},
            {"caption": "Verse les deux dans le grand carré : 9 + 16 = 25 !",
             "voice": "Si tu verses l'eau des deux petits carrés dans le grand carré, neuf plus seize égale vingt-cinq !",
             "visual": "pythagore", "step": 2},
            {"caption": "5 × 5 = 25 → donc le grand côté mesure 5 !",
             "voice": "Vingt-cinq, c'est cinq fois cinq ! Donc le grand côté mesure exactement cinq !",
             "visual": "pythagore", "step": 3},
        ],
    },
    {
        "id": "5e-relatifs-addition",
        "grade": "5ème / 4ème",
        "color": "#8b5cf6",
        "title": "Nombres Relatifs : l'Ascenseur",
        "scenes": [
            {"caption": "Les nombres négatifs ? Pense à un ascenseur avec sous-sols !",
             "voice": "Pour les nombres positifs et négatifs, imagine un ascenseur avec des parkings en sous-sol.",
             "visual": "elevator", "step": 0},
            {"caption": "−3 + 5 : tu pars du sous-sol −3 et tu MONTES de 5.",
             "voice": "Moins trois plus cinq : tu pars du sous-sol moins trois, et tu montes de cinq étages.",
             "visual": "elevator", "step": 1},
            {"caption": "−3 → −2 → −1 → 0 → +1 → +2 ! Résultat : +2.",
             "voice": "Tu passes par zéro et tu arrives à l'étage plus deux !",
             "visual": "elevator", "step": 2},
            {"caption": "Et −4 − 2 ? Tu descends encore de 2 → −6 !",
             "voice": "Et moins quatre moins deux ? Tu pars de moins quatre et tu descends encore de deux : moins six !",
             "visual": "elevator", "step": 3},
        ],
    },
    {
        "id": "cm1-fractions-sens",
        "grade": "CM1 → 4ème",
        "color": "#0284c7",
        "title": "Les Fractions : le Haut compte, le Bas découpe",
        "scenes": [
            {"caption": "Une fraction a 2 étages : le BAS découpe, le HAUT compte.",
             "voice": "Dans une fraction, retiens une seule règle : le bas découpe, le haut compte.",
             "visual": "fraction", "step": 0},
            {"caption": "Dans 3/4 : le 4 en bas coupe la barre en 4 parts égales.",
             "voice": "Dans trois quarts, le quatre en bas coupe la barre en quatre parts identiques.",
             "visual": "fraction", "step": 1},
            {"caption": "Le 3 en haut colorie 3 parts. C'est tout !",
             "voice": "Et le trois en haut dit qu'on prend trois de ces parts.",
             "visual": "fraction", "step": 2},
            {"caption": "Piège évité : 1/8 est PLUS PETIT que 1/4 !",
             "voice": "Piège évité : un huitième est plus petit qu'un quart car on coupe en plus de morceaux !",
             "visual": "fraction", "step": 3},
        ],
    },
    # --- AUTRES LEÇONS CLÉS CP -> 3ÈME ---
    {
        "id": "4e-relatifs-mult",
        "grade": "4ème",
        "color": "#4f46e5",
        "title": "Multiplier des Relatifs : la Règle des Signes",
        "scenes": [
            {"caption": "Multiplier des + et des − ? Fais 2 étapes séparées !",
             "voice": "Pour multiplier des nombres relatifs, fais toujours deux étapes : d'abord le signe, puis le nombre.",
             "visual": "signs", "step": 0},
            {"caption": "MÊME signe (+×+ ou −×−) = toujours POSITIF (+) !",
             "voice": "Même signe égale positif ! L'ennemi de mon ennemi est mon ami : moins par moins égale plus.",
             "visual": "signs", "step": 1},
            {"caption": "Signes DIFFÉRENTS (+×− ou −×+) = NÉGATIF (−) !",
             "voice": "Signes différents égale négatif ! Plus par moins donne toujours moins.",
             "visual": "signs", "step": 2},
            {"caption": "Exemple : (−3) × (−5) → même signe (+) et 3×5 = 15 → +15 !",
             "voice": "Exemple : moins trois fois moins cinq. Même signe donc plus, trois fois cinq quinze : plus quinze !",
             "visual": "signs", "step": 3},
        ],
    },
    {
        "id": "4e-fractions-operations",
        "grade": "4ème",
        "color": "#4f46e5",
        "title": "Additionner & Multiplier des Fractions",
        "scenes": [
            {"caption": "ADDITION : 1/2 + 1/4. Il faut la même découpe !",
             "voice": "Pour additionner un demi et un quart, il faut d'abord des parts de même taille.",
             "visual": "frac_ops", "step": 0},
            {"caption": "On transforme 1/2 en 2/4 → 2/4 + 1/4 = 3/4 !",
             "voice": "On transforme un demi en deux quarts. Deux quarts plus un quart égale trois quarts !",
             "visual": "frac_ops", "step": 1},
            {"caption": "MULTIPLICATION : 2/3 × 4/5 → c'est tout droit !",
             "voice": "Pour multiplier des fractions, c'est super facile : tu vas tout droit !",
             "visual": "frac_ops", "step": 2},
            {"caption": "Haut × Haut (2×4 = 8), Bas × Bas (3×5 = 15) → 8/15 !",
             "voice": "En haut deux fois quatre égale huit, en bas trois fois cinq égale quinze : huit quinzièmes !",
             "visual": "frac_ops", "step": 3},
        ],
    },
    {
        "id": "ce2-multiplication-paquets",
        "grade": "CE2",
        "color": "#0ea5e9",
        "title": "Multiplication Japonaise : découpe 7 × 8",
        "scenes": [
            {"caption": "Bloqué sur 7 × 8 ? Imagine un rectangle de 7 sur 8.",
             "voice": "Bloqué sur sept fois huit ? Dessine-le comme un rectangle de sept lignes sur huit colonnes.",
             "visual": "area_mult", "step": 0},
            {"caption": "Coupe le 7 en deux morceaux faciles : 5 et 2 !",
             "voice": "Coupe sept en deux nombres super faciles : cinq et deux.",
             "visual": "area_mult", "step": 1},
            {"caption": "5 × 8 = 40 (facile !) et 2 × 8 = 16 (le double !).",
             "voice": "Cinq fois huit égale quarante. Deux fois huit égale seize.",
             "visual": "area_mult", "step": 2},
            {"caption": "Recolle les deux morceaux : 40 + 16 = 56 !",
             "voice": "Recolle les deux morceaux : quarante plus seize égale cinquante-six !",
             "visual": "area_mult", "step": 3},
        ],
    },
    {
        "id": "cp-amis-10",
        "grade": "CP",
        "color": "#10b981",
        "title": "Les Amis du 10 (calcul mental rapide)",
        "scenes": [
            {"caption": "Faire 8 + 5 sans compter sur ses doigts ? Facile !",
             "voice": "Faire huit plus cinq sans compter sur ses doigts ? Regarde la logique.",
             "visual": "tenframe", "step": 0},
            {"caption": "8 adore son ami du 10 : il lui manque juste 2.",
             "voice": "Huit est tout proche de dix. Il lui manque juste deux pour faire une boîte complète.",
             "visual": "tenframe", "step": 1},
            {"caption": "On pique 2 au 5 → on a 10, et il reste 3 !",
             "voice": "On prend deux dans le cinq. Ça remplit dix, et il reste trois à côté.",
             "visual": "tenframe", "step": 2},
            {"caption": "10 + 3 = 13 ! Ton cerveau va 3 fois plus vite.",
             "voice": "Dix plus trois égale treize ! C'est le secret du calcul mental rapide.",
             "visual": "tenframe", "step": 3},
        ],
    },
    {
        "id": "5e-priorites-pemdas",
        "grade": "5ème",
        "color": "#8b5cf6",
        "title": "Priorités Opératoires : la File VIP",
        "scenes": [
            {"caption": "Piège célèbre : combien fait 2 + 3 × 4 ?",
             "voice": "Piège célèbre : combien fait deux plus trois fois quatre ? Attention, ce n'est pas vingt !",
             "visual": "pemdas", "step": 0},
            {"caption": "Ordre VIP : 1. Parenthèses  2. × et ÷  3. + et −",
             "voice": "En maths, il y a une file VIP : d'abord les parenthèses, puis fois et divisé, et enfin plus et moins.",
             "visual": "pemdas", "step": 1},
            {"caption": "Ici, 3 × 4 est VIP ! On calcule d'abord 3 × 4 = 12.",
             "voice": "Ici, trois fois quatre passe en premier : ça donne douze.",
             "visual": "pemdas", "step": 2},
            {"caption": "Ensuite 2 + 12 = 14 ! Tu as évité le piège n°1.",
             "voice": "Ensuite seulement, deux plus douze égale quatorze !",
             "visual": "pemdas", "step": 3},
        ],
    },
    {
        "id": "3e-thales",
        "grade": "3ème",
        "color": "#e11d48",
        "title": "Théorème de Thalès : le Zoom Photo",
        "scenes": [
            {"caption": "Thalès = un petit triangle et un grand triangle (parallèles).",
             "voice": "Le théorème de Thalès, c'est simplement un zoom photo entre un petit triangle et un grand triangle.",
             "visual": "thales", "step": 0},
            {"caption": "Si le côté passe de 3 cm à 6 cm, le ZOOM est ×2 !",
             "voice": "Regarde : le petit côté passe de trois centimètres à six centimètres. Le zoom est donc fois deux !",
             "visual": "thales", "step": 1},
            {"caption": "Alors TOUS les autres côtés subissent le même zoom ×2 !",
             "voice": "Donc tous les autres côtés sont aussi multipliés par deux.",
             "visual": "thales", "step": 2},
            {"caption": "Le côté de 4 cm devient 4 × 2 = 8 cm ! Facile !",
             "voice": "Le côté de quatre centimètres devient huit centimètres. C'est tout ça, Thalès !",
             "visual": "thales", "step": 3},
        ],
    },
    {
        "id": "3e-fonctions",
        "grade": "3ème",
        "color": "#e11d48",
        "title": "Les Fonctions : la Machine f(x)",
        "scenes": [
            {"caption": "Une fonction f(x), c'est une machine à transformer les nombres !",
             "voice": "Une fonction f de x, c'est juste une machine avec une recette secrète.",
             "visual": "function", "step": 0},
            {"caption": "Recette de la machine : f(x) = 2x + 1 (×2 puis +1).",
             "voice": "Ici la recette est : multiplie par deux, puis ajoute un.",
             "visual": "function", "step": 1},
            {"caption": "On entre x = 4 dans le tuyau → 4 × 2 + 1 = 9 !",
             "voice": "On fait entrer le nombre quatre : quatre fois deux huit, plus un égale neuf !",
             "visual": "function", "step": 2},
            {"caption": "On écrit f(4) = 9. 4 est l'entrée, 9 est l'image !",
             "voice": "On note f de quatre égale neuf. Neuf est l'image de quatre par la machine !",
             "visual": "function", "step": 3},
        ],
    },
]


# ==============================================================================
# Utilitaires Pause / Priorité / Polices / Audio
# ==============================================================================
def set_low_priority():
    if os.name == "nt":
        try:
            import ctypes
            handle = ctypes.windll.kernel32.GetCurrentProcess()
            ctypes.windll.kernel32.SetPriorityClass(handle, BELOW_NORMAL_PRIORITY)
        except Exception:
            pass


def wait_if_paused():
    announced = False
    while PAUSE_FILE.exists():
        if not announced:
            print("\n⏸  [PAUSE] Génération en pause (0 % CPU). Supprimez videos/.pause ou lancez REPRENDRE_VIDEOS.bat pour reprendre.", flush=True)
            announced = True
        time.sleep(1.0)
    if announced:
        print("▶  [REPRISE] Reprise de la génération vidéo !", flush=True)


def load_font(size, bold=False):
    candidates = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(36, bold=True)
FONT_BIG = load_font(44, bold=True)
FONT_MED = load_font(30, bold=True)
FONT_SUB = load_font(28, bold=True)
FONT_BADGE = load_font(22, bold=True)


async def synth_edge_tts(text, out_mp3, voice_key="remy"):
    import re
    voice_name, rate, pitch = VOICES.get(voice_key, VOICES["remy"])
    # Ajoute des respirations naturelles aux virgules, deux-points et points
    calm_text = re.sub(r"\b(\d+)\s*[xX]\s+(plus|moins)\b", r"\1 fois \2", text)
    calm_text = re.sub(r"\s*,\s*", ", ... ", calm_text)
    calm_text = re.sub(r"\s*:\s*", ", ... ", calm_text)
    communicate = edge_tts.Communicate(calm_text, voice_name, rate=rate, pitch=pitch)
    await communicate.save(str(out_mp3))


def synth_windows_sapi(text, out_wav):
    ps = (
        "Add-Type -AssemblyName System.Speech; "
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
        "$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'fr*' } | Select-Object -First 1; "
        "if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }; "
        f"$s.SetOutputToWaveFile('{str(out_wav)}'); "
        f"$s.Speak('{text.replace(chr(39), chr(39)*2)}'); "
        "$s.Dispose()"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, creationflags=BELOW_NORMAL_PRIORITY)


def get_audio_duration(path):
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, creationflags=BELOW_NORMAL_PRIORITY
    )
    try:
        # Pause calme de 1,15s après chaque scène pour laisser le temps à l'enfant d'assimiler
        return max(4.0, float(res.stdout.strip()) + 1.15)
    except Exception:
        return 5.0


def make_scene_audio(text, tmp_dir, idx, voice_key="remy"):
    out_mp3 = tmp_dir / f"scene_{idx}.mp3"
    if HAS_EDGE_TTS:
        try:
            asyncio.run(synth_edge_tts(text, out_mp3, voice_key))
            if out_mp3.exists() and out_mp3.stat().st_size > 500:
                return out_mp3, get_audio_duration(out_mp3)
        except Exception as e:
            print(f"   (edge-tts indisponible, bascule voix Windows locale : {e})")
    out_wav = tmp_dir / f"scene_{idx}.wav"
    synth_windows_sapi(text, out_wav)
    return out_wav, get_audio_duration(out_wav)


# ==============================================================================
# Moteur de dessin animé 1280x720 (style studio pédagogique)
# ==============================================================================
def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def draw_centered_text(draw, text, cx, cy, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((cx - tw / 2, cy - th / 2), text, font=font, fill=fill)


def draw_pill_box(draw, text, cx, cy, border_color, fill_bg=(15, 23, 42)):
    bbox = draw.textbbox((0, 0), text, font=FONT_BIG)
    tw = max(480, bbox[2] - bbox[0] + 90)
    th = 86
    draw.rounded_rectangle([cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2], radius=22, fill=fill_bg, outline=border_color, width=5)
    draw_centered_text(draw, text, cx, cy - 3, FONT_BIG, border_color)


def draw_card(draw, x, y, w, h, lines, border_color):
    draw.rounded_rectangle([x, y, x + w, y + h], radius=22, fill=(30, 41, 59), outline=border_color, width=5)
    for i, line in enumerate(lines):
        cy = y + h / 2 + (i - (len(lines) - 1) / 2) * 40
        draw_centered_text(draw, line, x + w / 2, cy, FONT_MED, (248, 250, 252))


def make_base_bg():
    img = Image.new("RGB", (W, H), (15, 23, 42))
    draw = ImageDraw.Draw(img)
    # Soft vertical gradient
    for y in range(0, H, 4):
        r = int(15 + (30 - 15) * (y / H))
        g = int(23 + (27 - 23) * (y / H))
        b = int(42 + (75 - 42) * (y / H))
        draw.rectangle([0, y, W, y + 4], fill=(r, g, b))
    # Subtle studio dot grid
    for gx in range(48, W, 64):
        for gy in range(48, H, 64):
            draw.ellipse([gx - 2, gy - 2, gx + 2, gy + 2], fill=(51, 65, 85))
    return img


BASE_BG = make_base_bg()


def render_frame(lesson, scene, local_t, global_progress):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img)
    p = ease_out(min(1.0, local_t * 1.45))
    step = scene["step"]
    vis = scene["visual"]

    # Top progress bar
    draw.rectangle([0, 0, W, 8], fill=(30, 41, 59))
    draw.rectangle([0, 0, int(W * global_progress), 8], fill=(56, 189, 248))

    # Top badge + Lesson title
    draw.rounded_rectangle([32, 26, 260, 68], radius=20, fill=lesson["color"])
    draw_centered_text(draw, f"{lesson['grade']} • MINI-COURS", 146, 46, FONT_BADGE, (255, 255, 255))
    draw_centered_text(draw, lesson["title"], W // 2 + 60, 48, FONT_TITLE, (226, 232, 240))

    # --- Visual content per math topic ---
    if vis == "balance":
        # Pivot & beam
        draw.polygon([(W // 2, 365), (W // 2 - 44, 445), (W // 2 + 44, 445)], fill=(148, 163, 184))
        wobble = int(math.sin(local_t * math.pi * 2) * 6)
        draw.line([(290, 365 + wobble), (990, 365 - wobble)], fill=(248, 250, 252), width=10)
        left_txt = "2x + 3" if step == 0 else "2x" if step == 1 else "x"
        right_txt = "11" if step == 0 else "8" if step == 1 else "4"
        draw.rounded_rectangle([270, 245 + wobble, 530, 345 + wobble], radius=20, fill=(139, 92, 246), outline=(196, 181, 253), width=4)
        draw_centered_text(draw, left_txt, 400, 293 + wobble, FONT_BIG, (255, 255, 255))
        draw.rounded_rectangle([750, 245 - wobble, 1010, 345 - wobble], radius=20, fill=(16, 185, 129), outline=(110, 231, 183), width=4)
        draw_centered_text(draw, right_txt, 880, 293 - wobble, FONT_BIG, (255, 255, 255))
        msg = ["Balance équilibrée : 2x + 3 = 11", "On enlève 3 des deux côtés → 2x = 8", "On divise par 2 → x = 4 !", "Vérif : 2 × 4 + 3 = 11 ✔"][step]
        draw_pill_box(draw, msg, W // 2, 515, (56, 189, 248))

    elif vis == "pythagore":
        tx, ty, a, b = 520, 400, 140, 190
        draw.rectangle([tx - a, ty - a, tx, ty], fill=(24, 78, 119), outline=(56, 189, 248), width=5)
        draw_centered_text(draw, "3² = 9", tx - a // 2, ty - a // 2, FONT_MED, (248, 250, 252))
        draw.rectangle([tx, ty, tx + b, ty + 135], fill=(6, 95, 70), outline=(52, 211, 153), width=5)
        draw_centered_text(draw, "4² = 16", tx + b // 2, ty + 68, FONT_MED, (248, 250, 252))
        draw.polygon([(tx, ty), (tx, ty - a), (tx + b, ty)], fill=(120, 53, 15), outline=(245, 158, 11), width=6)
        draw.rectangle([tx, ty - 26, tx + 26, ty], outline=(245, 158, 11), width=4)
        fill_h = int(170 * (p if step >= 2 else 0.15))
        draw.rounded_rectangle([790, 175, 1120, 345], radius=22, fill=(30, 41, 59), outline=(167, 139, 250), width=5)
        draw.rounded_rectangle([795, 340 - fill_h, 1115, 340], radius=18, fill=(109, 40, 217))
        draw_centered_text(draw, "c² = 25 → c = 5" if step >= 3 else "9 + 16 = 25", 955, 260, FONT_MED, (255, 255, 255))

    elif vis == "elevator":
        floors = [-4, -3, -2, -1, 0, 1, 2, 3]
        start_x = 180
        active = -3 if step == 0 else (-3 + 5 * p if step == 1 else (2 if step == 2 else -4))
        for i, f in enumerate(floors):
            fx = start_x + i * 130
            col = (244, 63, 94) if f < 0 else (245, 158, 11) if f == 0 else (16, 185, 129)
            draw.rounded_rectangle([fx - 46, 270, fx + 46, 362], radius=16, fill=(30, 41, 59), outline=col, width=4)
            draw_centered_text(draw, f"+{f}" if f > 0 else str(f), fx, 316, FONT_MED, (248, 250, 252))
        cx = int(start_x + (active + 4) * 130)
        draw.ellipse([cx - 28, 185, cx + 28, 241], fill=(56, 189, 248))
        draw_centered_text(draw, "▲", cx, 212, FONT_MED, (15, 23, 42))
        eq = "−3 + 5 = +2  (on monte 5 étages)" if step < 3 else "−4 − 2 = −6  (on descend encore !)"
        draw_pill_box(draw, eq, W // 2, 485, (52, 211, 153) if step < 3 else (244, 63, 94))

    elif vis == "fraction":
        bx, by, bw, bh = 220, 220, 840, 125
        for i in range(4):
            filled = step >= 2 and i < 3
            fill = (79, 70, 229) if filled else (30, 41, 59)
            x1 = bx + i * (bw // 4) + 6
            x2 = bx + (i + 1) * (bw // 4) - 6
            draw.rounded_rectangle([x1, by, x2, by + bh], radius=16, fill=fill, outline=(248, 250, 252), width=4)
            if step >= 1:
                draw_centered_text(draw, "1/4", (x1 + x2) // 2, by + bh // 2, FONT_MED, (255, 255, 255))
        msg = ["HAUT = parts prises   |   BAS = découpe", "4 en bas → 4 parts égales", "3 en haut → 3 parts coloriées = 3/4", "1/8  <  1/4  (parts plus fines !)"][step]
        draw_pill_box(draw, msg, W // 2, 475, (245, 158, 11) if step == 3 else (56, 189, 248))

    elif vis == "signs":
        draw_card(draw, 160, 180, 430, 200, ["MÊME SIGNE", "(+) × (+) = +", "(−) × (−) = +"], (52, 211, 153))
        draw_card(draw, 690, 180, 430, 200, ["SIGNES DIFFÉRENTS", "(+) × (−) = −", "(−) × (+) = −"], (244, 63, 94))
        if step >= 3:
            draw_pill_box(draw, "(−3) × (−5)  =  +15 !", W // 2, 495, (52, 211, 153))

    elif vis == "frac_ops":
        if step <= 1:
            txt = "1/2 + 1/4  →  Même découpe !" if step == 0 else "2/4 + 1/4  =  3/4 !"
            draw_pill_box(draw, txt, W // 2, 310, (56, 189, 248))
            draw_centered_text(draw, "On n'additionne JAMAIS les chiffres du bas !", W // 2, 430, FONT_MED, (203, 213, 225))
        else:
            txt = "2/3 × 4/5  →  TOUT DROIT !" if step == 2 else "(2×4) / (3×5)  =  8/15 !"
            draw_pill_box(draw, txt, W // 2, 310, (52, 211, 153))
            draw_centered_text(draw, "Haut × Haut   et   Bas × Bas !", W // 2, 430, FONT_MED, (203, 213, 225))

    elif vis == "area_mult":
        gap = int(28 * (p if step == 1 else (1 if step > 1 else 0)))
        draw.rounded_rectangle([340, 155, 940, 320], radius=16, fill=(24, 78, 119), outline=(56, 189, 248), width=5)
        draw.rounded_rectangle([340, 320 + gap, 940, 415 + gap], radius=16, fill=(6, 95, 70), outline=(52, 211, 153), width=5)
        draw_centered_text(draw, "8", 640, 130, FONT_MED, (248, 250, 252))
        draw_centered_text(draw, "5", 300, 238, FONT_MED, (248, 250, 252))
        draw_centered_text(draw, "2", 300, 368 + gap, FONT_MED, (248, 250, 252))
        if step >= 2:
            draw_centered_text(draw, "5 × 8 = 40", 640, 238, FONT_BIG, (125, 211, 252))
            draw_centered_text(draw, "2 × 8 = 16", 640, 368 + gap, FONT_BIG, (110, 231, 183))
        if step >= 3:
            draw_pill_box(draw, "40 + 16 = 56 !", W // 2, 520, (245, 158, 11))

    elif vis == "tenframe":
        bx, by, cell = 190, 200, 92
        draw.rounded_rectangle([bx - 16, by - 16, bx + cell * 5 + 16, by + cell * 2 + 16], radius=22, outline=(56, 189, 248), width=5)
        for i in range(8):
            cx = bx + (i % 5) * cell + cell // 2
            cy = by + (i // 5) * cell + cell // 2
            draw.ellipse([cx - 30, cy - 30, cx + 30, cy + 30], fill=(56, 189, 248))
        for j in range(5):
            sx = 790 + (j % 3) * 95
            sy = 240 + (j // 3) * 95
            if j < 2 and step >= 2:
                tx = bx + ((8 + j) % 5) * cell + cell // 2
                ty = by + ((8 + j) // 5) * cell + cell // 2
                prog = p if step == 2 else 1.0
                sx = int(sx + (tx - sx) * prog)
                sy = int(sy + (ty - sy) * prog)
            draw.ellipse([sx - 30, sy - 30, sx + 30, sy + 30], fill=(52, 211, 153))
        if step >= 3:
            draw_pill_box(draw, "10 + 3 = 13 !", W // 2, 505, (52, 211, 153))

    elif vis == "pemdas":
        draw_card(draw, 140, 165, 290, 140, ["1. (   )", "Les Bosses"], (245, 158, 11))
        draw_card(draw, 495, 165, 290, 140, ["2. ×  ÷", "Les VIP"], (56, 189, 248))
        draw_card(draw, 850, 165, 290, 140, ["3. +  −", "À la fin"], (148, 163, 184))
        expr = ["2 + 3 × 4 = ?", "3 × 4 passe avant le + !", "2 + 12  (3×4 = 12)", "2 + 12 = 14 !"][step]
        draw_pill_box(draw, expr, W // 2, 455, (52, 211, 153) if step == 3 else (245, 158, 11))

    elif vis == "thales":
        draw.polygon([(360, 470), (920, 470), (580, 155)], outline=(225, 29, 72), width=6)
        draw.line([(470, 312), (750, 312)], fill=(56, 189, 248), width=7)
        draw_centered_text(draw, "Petit : 3 cm / 4 cm", 610, 278, FONT_MED, (56, 189, 248))
        draw_centered_text(draw, "Grand (×2) : 6 cm / 8 cm" if step >= 3 else "Grand : 6 cm / ? cm", 640, 430, FONT_MED, (253, 164, 175))
        if step >= 1:
            draw_pill_box(draw, "Coefficient de Zoom = ×2 !", W // 2, 535, (52, 211, 153))

    elif vis == "function":
        draw_card(draw, 110, 200, 260, 165, ["Entrée", "x = 4" if step >= 2 else "x"], (56, 189, 248))
        draw_card(draw, 460, 180, 360, 205, ["MACHINE f", "×2 puis +1"], (139, 92, 246))
        draw_card(draw, 910, 200, 260, 165, ["Sortie", "f(4) = 9" if step >= 2 else "f(x)"], (52, 211, 153))
        if step >= 3:
            draw_pill_box(draw, "4 × 2 + 1 = 9   →   f(4) = 9", W // 2, 490, (52, 211, 153))

    # --- Subtitle bar (DYS high readability) ---
    cap = scene["caption"]
    bbox = draw.textbbox((0, 0), cap, font=FONT_SUB)
    cw = min(W - 80, bbox[2] - bbox[0] + 64)
    draw.rounded_rectangle([W // 2 - cw // 2, H - 96, W // 2 + cw // 2, H - 30], radius=18, fill=(10, 15, 30), outline=(71, 85, 105), width=3)
    draw_centered_text(draw, cap, W // 2, H - 64, FONT_SUB, (248, 250, 252))

    return img


# ==============================================================================
# Génération d'une leçon complète en MP4
# ==============================================================================
def load_manifest():
    if MANIFEST_FILE.exists():
        try:
            return json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"videos": {}}


def save_manifest(data):
    MANIFEST_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def generate_lesson_video(lesson, voice_key="remy"):
    out_mp4 = VIDEOS_DIR / f"{lesson['id']}.mp4"
    print(f"\n🎬 Génération : {lesson['id']} ({lesson['title']}) [voix: {voice_key}]...", flush=True)

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        audio_files = []
        durations = []
        for idx, sc in enumerate(lesson["scenes"]):
            wait_if_paused()
            af, dur = make_scene_audio(sc["voice"], tmp, idx, voice_key)
            audio_files.append(af)
            durations.append(dur)

        # Concatenate scene audios into one WAV track with exact scene lengths
        full_audio = tmp / "full_audio.wav"
        filter_parts = []
        cmd_audio = ["ffmpeg", "-y", "-threads", "2"]
        for i, (af, dur) in enumerate(zip(audio_files, durations)):
            cmd_audio += ["-i", str(af)]
            filter_parts.append(f"[{i}:a]apad=whole_dur={dur:.3f},atrim=0:{dur:.3f},aformat=sample_rates=44100:channel_layouts=stereo[a{i}]")
        concat_inputs = "".join(f"[a{i}]" for i in range(len(audio_files)))
        filter_complex = ";".join(filter_parts) + f";{concat_inputs}concat=n={len(audio_files)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[outa]"
        cmd_audio += ["-filter_complex", filter_complex, "-map", "[outa]", str(full_audio)]
        subprocess.run(cmd_audio, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=BELOW_NORMAL_PRIORITY)

        total_dur = sum(durations)
        total_frames = int(round(total_dur * FPS))

        # Stream raw RGB frames directly into low-priority FFmpeg
        cmd_video = [
            "ffmpeg", "-y",
            "-threads", "2",
            "-f", "rawvideo",
            "-vcodec", "rawvideo",
            "-pix_fmt", "rgb24",
            "-s", f"{W}x{H}",
            "-r", str(FPS),
            "-i", "-",
            "-i", str(full_audio),
            "-c:v", "libx264",
            "-preset", "fast",
            "-crf", "24",
            "-pix_fmt", "yuv420p",
            "-c:a", "aac",
            "-b:a", "128k",
            "-movflags", "+faststart",
            "-shortest",
            str(out_mp4),
        ]

        proc = subprocess.Popen(cmd_video, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=BELOW_NORMAL_PRIORITY)
        frame_idx = 0
        for sc, dur in zip(lesson["scenes"], durations):
            sc_frames = int(round(dur * FPS))
            for f in range(sc_frames):
                if f % 6 == 0:
                    wait_if_paused()
                local_t = f / max(1, sc_frames - 1)
                g_prog = frame_idx / max(1, total_frames - 1)
                frame_img = render_frame(lesson, sc, local_t, g_prog)
                proc.stdin.write(frame_img.tobytes())
                frame_idx += 1

        proc.stdin.close()
        proc.wait()
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg a échoué (code {proc.returncode}) pour {lesson['id']}")

    size_kb = out_mp4.stat().st_size // 1024
    print(f"✅ Terminé : {out_mp4.name} ({total_dur:.1f}s, {size_kb} Ko)", flush=True)
    return {"file": f"videos/{out_mp4.name}", "duration": round(total_dur, 1), "sizeKB": size_kb}


def main():
    set_low_priority()
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)

    parser = argparse.ArgumentParser(description="Générateur local pausable de mini-cours vidéo MP4")
    parser.add_argument("--ids", nargs="*", help="Liste d'IDs de leçons à générer (sinon toutes)")
    parser.add_argument("--force", action="store_true", help="Regénérer même si déjà présent")
    args = parser.parse_args()

    manifest = load_manifest()
    targets = VIDEO_LESSONS if not args.ids else [l for l in VIDEO_LESSONS if l["id"] in args.ids]

    print(f"🚀 Générateur local démarré (priorité CPU basse, {len(targets)} vidéo(s) ciblée(s)).", flush=True)
    print("💡 Astuce : double-cliquez sur PAUSE_VIDEOS.bat à tout moment pour libérer 100 % du PC !", flush=True)

    for i, lesson in enumerate(targets):
        wait_if_paused()
        out_mp4 = VIDEOS_DIR / f"{lesson['id']}.mp4"
        if not args.force and out_mp4.exists() and lesson["id"] in manifest["videos"]:
            print(f"⏭  Déjà prête : {lesson['id']} (ignorée)", flush=True)
            continue
        voice_key = "remy" if i % 2 == 0 else "vivienne"
        info = generate_lesson_video(lesson, voice_key)
        info["voice"] = voice_key
        manifest["videos"][lesson["id"]] = info
        save_manifest(manifest)

    print("\n🎉 Toutes les vidéos demandées sont prêtes dans videos/ !", flush=True)


if __name__ == "__main__":
    main()
