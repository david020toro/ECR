"""Create the narration clips for ReelFelicidad using the project's Argentine voice."""

import asyncio
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "audio"
VOICE = "es-AR-TomasNeural"
RATE = "+4%"
PITCH = "-2Hz"
TRACKS = [
    ("felicidad-01-gancho", "Pensé que la felicidad se encontraba… me equivoqué."),
    ("felicidad-02-problema", "Leí libros, escuché frases, me guardé todo lo inspirador… y a la semana, la misma ansiedad de siempre. Porque entenderlo no es practicarlo."),
    ("felicidad-03-idea", "Marco Aurelio no escribía para que lo leyeran: escribía para acordarse, cada mañana, cómo quería actuar. La calma es un músculo. Un minuto de respiración y gratitud no parece nada… pero repetido, te cambia."),
    ("felicidad-04-paz", "Cuando alguien te ofende, hay un espacio entre lo que pasa y lo que hacés. Ahí vive tu paz. Y eso… no te lo saca nadie."),
    ("felicidad-05-invitacion", "Si te llevás algo, seguí el canal: es la forma de bancar este laburo. El video completo está abajo."),
    ("felicidad-06-cierre", "No se encuentra. Se despierta."),
]


async def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, text in TRACKS:
        destination = OUTPUT / f"{name}.mp3"
        await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(str(destination))
        print(f"Saved {destination.name}")


if __name__ == "__main__":
    asyncio.run(main())
