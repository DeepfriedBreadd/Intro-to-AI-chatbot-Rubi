"""Makes Rubi's voice clips (voice/*.mp3) and the list of them (voice-clips.js).

The voice is Kokoro-82M, a free AI voice with an Apache 2.0 licence
(https://huggingface.co/hexgrad/Kokoro-82M), run on our own computer with kokoro-onnx.
Run it again after changing any text that Rubi says. A line without a clip still
works: Rubi reads it with the device's own voice instead.

You need: pip install kokoro-onnx soundfile, ffmpeg, and two files from
https://github.com/thewh1teagle/kokoro-onnx/releases (kokoro-v1.0.onnx, voices-v1.0.bin)

    python build_voice.py <folder with the two model files> [voice name]
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

HERE = Path(__file__).resolve().parent
RATE = 24000

# How to say the Malay words (International Phonetic Alphabet). Without this the
# voice uses English rules and says "ubi" as "you-bye".
MALAY = {
    "rebana": "ɾəbˈanə", "ubi": "ˈubi", "rubi": "ɾˈubi", "Kelantan": "kəlˈantan", "Kelantanese": "kəlˌantanˈiːz",
    "Kelate": "kəlˈate", "temelang": "təməlˈaŋ", "baji": "bˈadʒi", "anak": "ˈanaʔ", "peleting": "pələtˈiŋ",
    "merbau": "məɾbˈaʊ", "darah": "dˈaɾah", "leban": "ləbˈan", "manau": "mˈanaʊ", "sega": "səɡˈa", "emas": "əmˈas",
    "tapang": "tˈapaŋ", "mubor": "mˈubɔɾ", "laban": "lˈaban", "kijang": "kˈidʒaŋ", "Kampung": "kˈampoŋ",
    "Baru": "bˈaɾu", "Bharu": "bˈaɾu", "Pupuk": "pˈupoʔ", "Sokor": "sˈokɔɾ", "Mat": "mˈat", "Yaacob": "jˈaʔkob",
    "bin": "bˈin", "Awang": "ˈawaŋ", "Besar": "bəsˈaɾ", "Banggol": "bˈaŋɡol", "Perdana": "pəɾdˈanə", "Pasir": "pˈaseɾ",
    "Mas": "mˈas", "Amok": "ˈamoʔ", "Gelanggang": "ɡəlˈaŋɡaŋ", "Seni": "sənˈi", "Kota": "kˈotə", "Adiguru": "ˌadiɡˈuɾu",
    "Kraf": "kɾˈaf", "Kraftangan": "kɾaftˈaŋan", "Muzium": "mˈuziəm", "Allahyarham": "ˌalahjˈaɾham", "Tuan": "tˈuan",
    "Haji": "hˈadʒi", "Mahmood": "mahmˈud", "Abdul": "ˈabdul", "Latif": "lˈatif", "Halim": "hˈalim", "Siti": "sˈiti",
    "Hajar": "hˈadʒaɾ", "Encik": "ˈentʃeʔ", "Pak": "pˈaʔ", "Mud": "mˈud", "Isa": "ˈisə", "Ya": "jˈa",
    "mengambil": "məŋˈambel", "ttewas": "tˈewas", "bano": "bˈano", "Festival Kesenian": "fˈɛstɪvəl kəsənˈian",
    "Rakyat": "ɾˈaʔjat", "Bachok": "bˈatʃoʔ", "Simfoni": "simfˈoni", "Pergendangan": "pəɾɡəndˈaŋan",
    "Noralam": "nɔɾˈalam", "Majid": "mˈadʒid", "PUSAKA": "pusˈakə", "Qiadah": "kijˈadah", "Kamus": "kˈamos",
    "Dewan": "dˈewan", "kayu": "kˈaju", "rabbana": "ɾabbˈanə", "Aisyah": "ˈaɪʃah",
}
MALAY_WORD = re.compile(r"\b(" + "|".join(sorted(map(re.escape, MALAY), key=len, reverse=True)) + r")\b", re.I)
MALAY_LOWER = {word.lower(): sound for word, sound in MALAY.items()}


def knowledge():
    """Topics, answers and areas, read from knowledge.js."""
    js = (HERE.parent / "knowledge.js").read_text(encoding="utf-8")
    base = js[js.index("const KNOWLEDGE_BASE"):js.index("const SECTIONS")]
    areas = js[js.index("const SECTIONS"):js.index("const SOURCES")]
    text = lambda key, src: [json.loads(f'"{m}"') for m in re.findall(r'\b' + key + r':\s*"((?:[^"\\]|\\.)*)"', src)]
    return text("topic", base), text("answer", base), text("name", areas), text("example", areas)


def all_lines():
    """Everything Rubi can say, without the user's name (bot.js takes the name out)."""
    topics, answers, areas, examples = knowledge()
    assert len(topics) == len(answers) and len(areas) == len(examples)
    phrase = ["the rebana ubi"] + [t[0].lower() + t[1:] for t in topics[1:]]
    areas = [a.lower() for a in areas]
    lines = list(answers)
    for p in phrase:
        lines += [f"Here's what I know about {p}.", f"Let's talk about {p}.", f"Let's move on to {p}.",
                  f"We just looked at {p}, but here it is again.", f"Nice link from {p}!",
                  f"I'm a rebana ubi myself, so here's what I can tell you about {p}.",
                  f"We were talking about {p}.", f"My answer about {p} comes from:"]
    for a, e in zip(areas, examples):
        lines += [f"Here's what's in {a}:", f'Ask about any of these in your own words, for example "{e}"']
    lines.append(", ".join(areas[:-1]) + " and " + areas[-1] + ".")
    for g in ("Good morning", "Good afternoon", "Good evening"):
        lines += [f"{g}! I'm Rubi, short for \"rebana ubi\". I'm your guide to the rebana ubi, the traditional Malay drum.",
                  f"{g}! What would you like to know about the rebana ubi?"]
    return lines + (HERE / "lines.txt").read_text(encoding="utf-8").splitlines()


def to_phonemes(tokenizer, text):
    """English rules for the sentence, our own pronunciation for the Malay words."""
    text = text.replace('"', "").replace(" cm", " centimetres").replace(":", ",").replace("(", ", ").replace(")", ",")
    text = re.sub(r"\s+,", ",", re.sub(r",\s*([,.])", r"\1", text)).strip(" ,")
    out = []
    for i, piece in enumerate(MALAY_WORD.split(text)):
        if i % 2:
            out.append(MALAY_LOWER[piece.lower()])
        elif piece.strip():
            lead, tail = piece[:1].isspace(), piece[-1:].isspace()
            out.append(" " * lead + tokenizer.phonemize(piece.strip(), "en-gb").strip() + " " * tail)
        else:
            out.append(piece)
    return re.sub(r"\s+([,.!?;])", r"\1", "".join(out))


def say(kokoro, text, voice, out):
    audio, rate = kokoro.create(to_phonemes(kokoro.tokenizer, text), voice=voice, is_phonemes=True, speed=1.0)
    assert rate == RATE
    audio = np.concatenate([audio * (0.89 / np.abs(audio).max()), np.zeros(int(RATE * 0.12), dtype=np.float32)])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                    "-b:a", "48k", str(out)], input=audio.astype("<f4").tobytes(), check=True)
    return len(audio) / RATE


if __name__ == "__main__":
    models = Path(sys.argv[1])
    voice = sys.argv[2] if len(sys.argv) > 2 else "bf_emma"
    kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
    clips, seconds = {}, 0
    lines = list(dict.fromkeys(t.strip() for t in all_lines() if t.strip()))
    print(len(lines), "lines to make", flush=True)
    for text in lines:
        name = hashlib.sha1(text.encode("utf-8")).hexdigest()[:10] + ".mp3"
        seconds += say(kokoro, text, voice, HERE / name)
        clips[text] = name
    for old in HERE.glob("*.mp3"):
        if old.name not in clips.values() and old.name != "silence.mp3":
            old.unlink()
    (HERE.parent / "voice-clips.js").write_text(
        "// Made by voice/build_voice.py: what Rubi says -> the clip in voice/. Do not edit by hand.\n"
        "const VOICE_CLIPS = " + json.dumps(clips, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8", newline="\n")
    print(len(clips), "clips,", round(seconds / 60, 1), "minutes")
