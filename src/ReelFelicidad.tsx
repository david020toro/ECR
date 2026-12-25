import React from 'react';
import { Audio } from '@remotion/media';
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

type StillProps = { file: string; from: number; duration: number; direction?: number };

const Still: React.FC<StillProps> = ({ file, from, duration, direction = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Sequence from={from * fps} durationInFrames={duration * fps} premountFor={fps}>
      <CanvasImage
        name={`Imagen · ${file}`}
        src={staticFile(`assets/felicidad/${file}`)}
        premountFor={fps}
        style={{
          position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
          scale: interpolate(frame, [0, duration * fps], [1.025, 1.09], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: `${interpolate(frame, [0, duration * fps], [0, direction * -18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px 0px`,
          filter: 'brightness(.76) saturate(.86)',
        }}
      />
    </Sequence>
  );
};

const script = [
  { start: 0, end: 3, text: 'Pensé que la felicidad se encontraba… me equivoqué.' },
  { start: 3, end: 12, text: 'Leí libros, escuché frases, me guardé todo lo inspirador… y a la semana, la misma ansiedad de siempre. Porque entenderlo no es practicarlo.' },
  { start: 12, end: 25, text: 'Marco Aurelio no escribía para que lo leyeran: escribía para acordarse, cada mañana, cómo quería actuar. La calma es un músculo. Un minuto de respiración y gratitud no parece nada… pero repetido, te cambia.' },
  { start: 25, end: 34, text: 'Cuando alguien te ofende, hay un espacio entre lo que pasa y lo que hacés. Ahí vive tu paz. Y eso… no te lo saca nadie.' },
  { start: 34, end: 41, text: 'Si te llevás algo, seguí el canal: es la forma de bancar este laburo. El video completo está abajo.' },
  { start: 41, end: 44, text: 'No se encuentra. Se despierta.' },
];

const highlight = (text: string) => {
  const found = text.match(/me equivoqué|entenderlo|practicarlo|músculo|repetido|ahí vive tu paz|no te lo saca nadie|seguí el canal|video completo|se despierta/i)?.[0];
  return found?.toLowerCase();
};

const WordCaption: React.FC<{ text: string; start: number; end: number }> = ({ text, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const allWords = text.trim().split(/\s+/);
  const speechFrames = Math.max(1, (end - start) * fps);
  const currentIndex = Math.min(allWords.length - 1, Math.floor(Math.max(0, frame - start * fps) / speechFrames * allWords.length));
  const visible = allWords.slice(Math.max(0, currentIndex - 4), currentIndex + 1);
  const active = allWords[currentIndex]?.replace(/[.,!?…:;]+$/, '').toLowerCase();
  const accent = highlight(text);
  return (
    <div style={{ position: 'absolute', top: '61%', left: 100, right: 100, minHeight: 112, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ maxWidth: 880, padding: '16px 24px', borderRadius: 18, background: 'rgba(5,8,12,.68)', textAlign: 'center', fontFamily: 'Arial, sans-serif', fontSize: 48, lineHeight: 1.16, fontWeight: 750, textShadow: '0 3px 18px rgba(0,0,0,.8)' }}>
        {visible.map((word, index) => {
          const normalized = word.replace(/[.,!?…:;]+$/, '').toLowerCase();
          const color = normalized === active || normalized === accent || accent?.includes(normalized) ? '#f02a43' : '#fff';
          return <span key={`${currentIndex}-${index}`} style={{ color, marginRight: 12 }}>{word}</span>;
        })}
      </div>
    </div>
  );
};

export const ReelFelicidad: React.FC<{ showSafeArea: boolean }> = ({ showSafeArea }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inCTA = frame >= 34 * fps && frame < 41 * fps;
  const buttonOpacity = interpolate(frame, [35.45 * fps, 35.7 * fps, 37.45 * fps, 37.7 * fps], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const finalOpacity = interpolate(frame, [41 * fps, 41.35 * fps, 44 * fps], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#09090b', color: '#fff', overflow: 'hidden', fontFamily: 'Arial, sans-serif' }}>
      <Still file="1.jpg" from={0} duration={3} />
      <Still file="2.jpg" from={3} duration={1.6} direction={1} />
      <Still file="3.jpg" from={4.6} duration={1.6} direction={-1} />
      <Still file="4.jpg" from={6.2} duration={1.7} direction={1} />
      <Still file="5.jpg" from={7.9} duration={2.1} direction={-1} />
      <Still file="6.jpg" from={12} duration={3.5} direction={1} />
      <Still file="7.jpg" from={15.5} duration={3.2} direction={-1} />
      <Still file="8.jpg" from={18.7} duration={3.4} direction={1} />
      <Still file="9.jpg" from={25} duration={4.5} direction={-1} />
      <Still file="10.jpg" from={29.5} duration={11.5} direction={1} />
      <Still file="11.jpg" from={41} duration={4} direction={-1} />

      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.32), transparent 30%, rgba(0,0,0,.16) 53%, rgba(0,0,0,.48))' }} />

      {frame < 3 * fps && <div style={{ position: 'absolute', top: '12%', left: 70, right: 70, textAlign: 'center', fontSize: 86, fontWeight: 900, letterSpacing: 2, color: '#f02a43', textShadow: '0 5px 28px #000' }}>ME EQUIVOQUÉ</div>}
      {frame >= 3 * fps && frame < 12 * fps && <div style={{ position: 'absolute', top: '39%', left: 60, right: 60, textAlign: 'center', fontSize: 53, fontWeight: 850, color: '#fff', textShadow: '0 3px 22px #000' }}>ENTENDER <span style={{ color: '#f02a43' }}>≠</span> PRACTICAR</div>}
      {frame >= 12 * fps && frame < 25 * fps && <div style={{ position: 'absolute', top: '39%', left: 65, right: 65, textAlign: 'center', fontSize: 54, fontWeight: 850, color: '#fff', textShadow: '0 3px 22px #000' }}>LA CALMA ES UN <span style={{ color: '#f02a43' }}>MÚSCULO</span></div>}
      {frame >= 25 * fps && frame < 34 * fps && <div style={{ position: 'absolute', top: '39%', left: 65, right: 65, textAlign: 'center', fontSize: 66, fontWeight: 850, color: '#fff', textShadow: '0 3px 22px #000' }}>AHÍ VIVE <span style={{ color: '#f02a43' }}>TU PAZ</span></div>}

      {script.map((caption) => frame >= caption.start * fps && frame < caption.end * fps && (
        <WordCaption key={caption.start} text={caption.text} start={caption.start} end={caption.end} />
      ))}

      {inCTA && frame >= 39 * fps && <div style={{ position: 'absolute', top: '42%', left: 70, right: 70, textAlign: 'center', fontSize: 50, fontWeight: 800, textShadow: '0 3px 18px #000' }}>VIDEO COMPLETO <span style={{ color: '#f02a43' }}>↓</span></div>}
      {inCTA && <div style={{ position: 'absolute', top: '48%', left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: buttonOpacity }}>
        <div style={{ padding: '16px 34px', borderRadius: 50, background: '#f02a43', color: '#fff', fontSize: 32, fontWeight: 850, boxShadow: '0 7px 28px rgba(0,0,0,.5)' }}>●　SUSCRIBITE</div>
      </div>}
      {frame >= 41 * fps && <div style={{ position: 'absolute', top: '46%', left: 40, right: 40, textAlign: 'center', fontSize: 54, letterSpacing: 7, fontWeight: 700, color: '#fff', textShadow: '0 3px 24px #000', opacity: finalOpacity }}>EL CÍRCULO ROJO</div>}

      {showSafeArea && <div style={{ position: 'absolute', top: '75%', left: 0, right: 0, height: '25%', borderTop: '2px dashed rgba(255,90,90,.7)', background: 'rgba(255,60,60,.08)', color: '#fff', fontSize: 24, padding: 16 }}>Zona reservada para controles y descripción de Shorts</div>}
      <Audio name="Música · piano ambiental" src={staticFile('audio/ecr-ambient-piano.wav')} volume={0.1} premountFor={fps} />
      <Sequence from={0} durationInFrames={3 * fps} premountFor={fps}><Audio name="Voz · Gancho" src={staticFile('audio/felicidad-01-gancho.mp3')} playbackRate={1.21} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={3 * fps} durationInFrames={9 * fps} premountFor={fps}><Audio name="Voz · El problema" src={staticFile('audio/felicidad-02-problema.mp3')} playbackRate={1.06} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={12 * fps} durationInFrames={13 * fps} premountFor={fps}><Audio name="Voz · La idea" src={staticFile('audio/felicidad-03-idea.mp3')} playbackRate={1.08} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={25 * fps} durationInFrames={9 * fps} premountFor={fps}><Audio name="Voz · Ahí vive tu paz" src={staticFile('audio/felicidad-04-paz.mp3')} playbackRate={1.0} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={34 * fps} durationInFrames={7 * fps} premountFor={fps}><Audio name="Voz · Invitación" src={staticFile('audio/felicidad-05-invitacion.mp3')} playbackRate={1.03} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={41 * fps} durationInFrames={3 * fps} premountFor={fps}><Audio name="Voz · Cierre" src={staticFile('audio/felicidad-06-cierre.mp3')} playbackRate={1.11} volume={1} premountFor={fps} /></Sequence>
      <Sequence from={35.45 * fps} durationInFrames={2.2 * fps} premountFor={fps}><Audio name="SFX · Clic suave de suscripción" src={staticFile('audio/click-suscribite.wav')} volume={0.28} premountFor={fps} /></Sequence>
    </AbsoluteFill>
  );
};
