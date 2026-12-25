"""Create the ECR Spanish (Argentina) narration and a soft piano bed.

Set ECR_TTS_SITE_PACKAGES to the site's existing Edge TTS runtime if it is not
installed for the Python interpreter running this script.
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import sys
import wave
from array import array
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOICE = "es-AR-TomasNeural"
RUNTIME = Path(os.environ.get("ECR_TTS_SITE_PACKAGES", ROOT / ".tts-runtime"))
if RUNTIME.exists():
    sys.path.insert(0, str(RUNTIME))

TRACKS = [
    ("scene-01", "Estás lavando los platos, manejando o tratando de dormir… y de golpe vuelve ese error."),
    ("scene-02", "Esa decisión que hoy tomarías distinto. Y te seguís hablando como si todavía pudieras cambiarlo."),
    ("scene-03", "Reconocer un error está bien. Lo que te desgasta es convertir ese recuerdo en un castigo que repetís todos los días."),
    ("scene-04", "Una cosa es aprender de lo que hiciste. Otra muy distinta es usarlo para demostrarte que fallaste."),
    ("scene-05", "Los estoicos lo veían simple: si no podés cambiar lo que pasó, decidí qué hacés con lo que aprendiste."),
    ("scene-06a", "Así que la próxima vez, no te preguntes: ¿cómo pude hacer eso? Preguntate: ¿qué puedo hacer hoy para no repetirlo? Esa pequeña diferencia…"),
    ("scene-06b", "Cambia todo."),
]


async def create_voice() -> None:
    import edge_tts

    output = ROOT / "public" / "audio"
    output.mkdir(parents=True, exist_ok=True)
    for name, text in TRACKS:
        path = output / f"{name}.mp3"
        await edge_tts.Communicate(text, VOICE, rate="+4%", pitch="-2Hz").save(str(path))
        print(f"Saved {path.name}")
    (output / "voice-script.json").write_text(
        json.dumps({"voice": VOICE, "rate": "+4%", "pitch": "-2Hz", "tracks": dict(TRACKS)}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def piano_note(freq: float, seconds: float, sample_rate: int, amplitude: float) -> array:
    count = int(seconds * sample_rate)
    result = array("f", [0.0]) * count
    partials = (1.0, 0.38, 0.20, 0.105, 0.06)
    for i in range(count):
        t = i / sample_rate
        envelope = (1 - math.exp(-t * 48)) * math.exp(-1.3 * t)
        sample = sum(gain * math.sin(2 * math.pi * freq * harmonic * t) for harmonic, gain in enumerate(partials, 1))
        result[i] = sample * envelope * amplitude
    return result


def create_score() -> None:
    output = ROOT / "public" / "audio" / "ecr-ambient-piano.wav"
    sample_rate, duration = 24000, 48
    total = sample_rate * duration
    left = array("f", [0.0]) * total
    right = array("f", [0.0]) * total
    chords = [
        (146.83, 174.61, 220.00, 329.63),  # Dm add9
        (116.54, 174.61, 220.00, 293.66),  # Bb maj7
        (87.31, 130.81, 174.61, 196.00),   # F add9
        (130.81, 196.00, 293.66, 329.63),  # C add9
    ]
    events: list[tuple[float, float, float]] = []
    for bar, chord in enumerate(chords * 2):
        start = bar * 6.0
        # Broken low piano chords, gently spaced to leave room for the voice.
        for offset, note in zip((0.0, 1.45, 2.9, 4.35), chord):
            events.append((start + offset, note, 0.16 if offset == 0 else 0.09))
        events.append((start + 0.05, chord[0] / 2, 0.055))

    for start, freq, amp in events:
        note = piano_note(freq, 3.8, sample_rate, amp)
        offset = int(start * sample_rate)
        for i, value in enumerate(note):
            target = offset + i
            if target >= total:
                break
            left[target] += value
            right[target] += value * 0.96
            if target + 7200 < total:
                left[target + 7200] += value * 0.10
                right[target + 7200] += value * 0.12

    output.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(output), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(sample_rate)
        chunk = 4096
        for start in range(0, total, chunk):
            frames = bytearray()
            for i in range(start, min(start + chunk, total)):
                time = i / sample_rate
                fade_in = min(1.0, time / 1.3)
                fade_out = min(1.0, (duration - time) / 2.4)
                envelope = fade_in * fade_out
                frames.extend(int(max(-0.88, min(0.88, left[i] * envelope)) * 32767).to_bytes(2, "little", signed=True))
                frames.extend(int(max(-0.88, min(0.88, right[i] * envelope)) * 32767).to_bytes(2, "little", signed=True))
            wav.writeframesraw(frames)
    print(f"Saved {output.name}")


if __name__ == "__main__":
    asyncio.run(create_voice())
    create_score()
