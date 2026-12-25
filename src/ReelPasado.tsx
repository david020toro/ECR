import React from 'react';
import { Audio, Video } from '@remotion/media';
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Series,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type ReelPasadoProps = {
  showSafeArea: boolean;
  visualMode: 'placeholder' | 'assets';
};

type CaptionLineProps = {
  text: string;
  startSeconds?: number;
  speechSeconds: number;
  holdSeconds?: number;
  warm: boolean;
};

const colors = {
  ink: '#102033',
  blue: '#244863',
  red: '#e6213d',
  gold: '#f2c36f',
  cream: '#fff9ed',
};

const CaptionLine: React.FC<CaptionLineProps> = ({
  text,
  startSeconds = 0,
  speechSeconds,
  holdSeconds = 0,
  warm,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = startSeconds * fps;
  const speechFrames = Math.max(1, speechSeconds * fps);
  const endFrame = startFrame + speechFrames;
  const words = text.trim().split(/\s+/);
  const activeWord = Math.min(words.length - 1, Math.floor(Math.max(0, frame - startFrame) / speechFrames * words.length));
  const isVisible = frame >= startFrame && frame < endFrame + holdSeconds * fps;
  const lines: string[][] = [];
  let line: string[] = [];
  let lineLength = 0;
  words.forEach((word) => {
    const nextLength = lineLength + word.length + (line.length > 0 ? 1 : 0);
    if (line.length > 0 && nextLength > 31) {
      lines.push(line);
      line = [];
      lineLength = 0;
    }
    line.push(word);
    lineLength += word.length + (line.length > 1 ? 1 : 0);
  });
  if (line.length > 0) lines.push(line);

  if (!isVisible) return null;

  return (
    <div style={{ position: 'absolute', top: '48%', left: '7%', right: '7%', width: '86%', margin: '0 auto', display: 'flex', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ width: '100%', maxWidth: 900, padding: '12px 20px', boxSizing: 'border-box', borderRadius: 16, background: 'rgba(3, 10, 18, .46)', fontSize: 44, fontWeight: 620, lineHeight: 1.16, letterSpacing: -0.5, textShadow: '0 3px 18px rgba(0,0,0,.9)' }}>
        {lines.map((lineWords, lineIndex) => (
          <div key={lineIndex} style={{ display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            {lineWords.map((word, wordInLine) => {
              const index = lines.slice(0, lineIndex).reduce((sum, prior) => sum + prior.length, 0) + wordInLine;
              return <span key={`${index}-${word}`} style={{ color: index === activeWord ? (warm ? colors.gold : '#ff5268') : 'rgba(255,249,237,.9)', marginRight: 9 }}>{word}</span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

type SceneProps = {
  title: string;
  cue?: string;
  asset: string;
  mediaType: 'video' | 'image';
  playbackRate?: number;
  palette: 'night' | 'dawn';
  motif: 'opening' | 'montage' | 'still' | 'split' | 'statue' | 'sea';
  captions: Array<{ text: string; startSeconds?: number; speechSeconds: number; holdSeconds?: number }>;
  voice: string;
  ctaFromSeconds?: number;
  finalQuestions?: boolean;
  showSafeArea: boolean;
};

const Scene: React.FC<SceneProps> = ({
  title,
  cue,
  asset,
  mediaType,
  playbackRate = 1,
  palette,
  motif,
  captions,
  voice,
  ctaFromSeconds,
  finalQuestions,
  showSafeArea,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const warm = palette === 'dawn';
  const sceneSeconds = motif === 'opening' ? 5.8 : motif === 'montage' ? 6.48 : motif === 'still' ? 7.68 : motif === 'split' ? 6.7 : motif === 'statue' ? 6.19 : 12.45;
  const move = interpolate(frame, [0, sceneSeconds * fps], motif === 'opening' ? [1.09, 1.16] : [1.03, 1.1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const cueOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ctaOpacity = ctaFromSeconds === undefined ? 0 : interpolate(frame, [ctaFromSeconds * fps, (ctaFromSeconds + 0.32) * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: warm ? '#bba37e' : colors.blue, color: colors.cream, overflow: 'hidden', fontFamily: 'Inter, Arial, sans-serif', fontWeight: 350 }}>
      {mediaType === 'video' ? (
        <Video
          name={`Clip · ${title}`}
          src={staticFile(`assets/${asset}`)}
          muted
          playbackRate={playbackRate}
          premountFor={fps}
          objectFit="cover"
          style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${motif === 'opening' ? move * 1.28 : move}) ${motif === 'opening' ? 'translateY(9%)' : ''}`, filter: warm ? 'brightness(1.12) saturate(.88) contrast(.93)' : 'brightness(1.24) saturate(.82) contrast(.92)' }}
        />
      ) : (
        <CanvasImage
          name={`Imagen · ${title}`}
          src={staticFile(`assets/${asset}`)}
          premountFor={fps}
          style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${move})`, filter: 'brightness(1.06) saturate(.9)' }}
        />
      )}

      <AbsoluteFill style={{ background: warm ? 'linear-gradient(180deg, rgba(255,205,116,.08), rgba(78,49,28,.12))' : 'linear-gradient(180deg, rgba(91,150,188,.14), rgba(13,31,49,.14))', translate: '9.1px 0px' }} />
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 5px, rgba(255,255,255,.03) 6px)' }} />

      <div style={{ position: 'absolute', top: 70, left: 74, width: 58, height: 58, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.red, color: '#fff', fontSize: 13, fontWeight: 800, letterSpacing: 0.5, boxShadow: '0 0 32px rgba(230,33,61,.38)' }}>ECR</div>

      <div style={{ position: 'absolute', top: '13%', left: 82, right: 82, textAlign: 'center', opacity: cueOpacity }}>
        {motif === 'opening' && <div style={{ marginBottom: 24, fontSize: 23, letterSpacing: 6, textTransform: 'uppercase', color: '#e8f2f8' }}>Una charla para cuando pesa</div>}
        <div style={{ fontSize: 64, fontWeight: 570, letterSpacing: -1.8, lineHeight: 1.06, textShadow: '0 4px 25px rgba(0,0,0,.48)' }}>{title}</div>
      </div>

      {cue && <div style={{ position: 'absolute', top: '32%', left: 86, right: 86, padding: '10px 18px', borderRadius: 14, background: 'rgba(4,11,18,.34)', textAlign: 'center', color: warm ? colors.gold : '#f4f7fa', fontSize: 42, lineHeight: 1.18, fontWeight: 650, letterSpacing: 0.5, textShadow: '0 4px 22px rgba(0,0,0,.62)', opacity: cueOpacity }}>{cue}</div>}

      {finalQuestions && <div style={{ position: 'absolute', top: '30%', left: 80, right: 80, padding: '18px 22px', borderRadius: 18, background: 'rgba(4,10,16,.7)', textAlign: 'center', fontSize: 38, lineHeight: 1.32, fontWeight: 650, textShadow: '0 3px 14px rgba(0,0,0,.55)' }}>
        <div style={{ color: 'rgba(255,249,237,.92)', textDecoration: 'line-through', textDecorationColor: colors.red, textDecorationThickness: 4 }}>¿Cómo pude hacer eso?</div>
        <div style={{ color: colors.gold }}>¿Qué puedo hacer hoy para no repetirlo?</div>
      </div>}

      {captions.map((caption, index) => <CaptionLine key={`${index}-${caption.text}`} {...caption} warm={warm} />)}

      {voice === 'scene-06a.mp3' && <Sequence from={Math.round(10.58 * fps)} premountFor={fps}>
        <Audio name="Voz · Cambia todo" src={staticFile('audio/scene-06b.mp3')} volume={1} premountFor={fps} />
      </Sequence>}

      {ctaFromSeconds !== undefined && ctaOpacity > 0 && <div style={{ position: 'absolute', top: '66%', left: 86, right: 86, textAlign: 'center', color: '#fff4db', fontSize: 35, lineHeight: 1.24, fontWeight: 650, textShadow: '0 4px 22px rgba(0,0,0,.8)', opacity: ctaOpacity }}>Guardalo para el próximo día<br />que te pese el pasado.</div>}

      {showSafeArea && <div style={{ position: 'absolute', top: '75%', left: 0, right: 0, height: '25%', borderTop: '2px dashed rgba(255,95,95,.42)', background: 'rgba(255,95,95,.04)', color: 'rgba(255,190,190,.8)', fontSize: 20, padding: 12, boxSizing: 'border-box', pointerEvents: 'none' }}>Zona reservada para descripción y controles de la app</div>}

      <Audio name={`Voz · ${title}`} src={staticFile(`audio/${voice}`)} volume={1} premountFor={fps} />
    </AbsoluteFill>
  );
};

export const ReelPasado: React.FC<ReelPasadoProps> = ({ showSafeArea }) => {
  const { fps } = useVideoConfig();
  const outroFrame = useCurrentFrame();
  const logoOpacity = interpolate(outroFrame, [12, 25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#07080b' }}>
      <Series>
        <Series.Sequence name="01 Gancho · manos bajo la canilla" durationInFrames={174} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="Ese error otra vez." asset="01-lavabo-gancho.mp4" mediaType="video" playbackRate={0.9} palette="night" motif="opening" voice="scene-01.mp3" captions={[{ text: 'Estás lavando los platos, manejando o tratando de dormir… y de golpe vuelve ese error.', speechSeconds: 5.3, holdSeconds: 0.5 }]} />
        </Series.Sequence>
        <Series.Sequence name="02 Espejo · auto · insomnio" durationInFrames={194} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="Lo que vuelve a tu cabeza." cue="Y TE SEGUÍS HABLANDO…" asset="02-espejo-auto-insomnio.mp4" mediaType="video" playbackRate={0.8} palette="night" motif="montage" voice="scene-02.mp3" captions={[{ text: 'Esa decisión que hoy tomarías distinto. Y te seguís hablando como si todavía pudieras cambiarlo.', speechSeconds: 6.48 }]} />
        </Series.Sequence>
        <Series.Sequence name="03 Castigo diario" durationInFrames={230} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="Reconocer no es castigarte." cue="CASTIGO DIARIO" asset="03-castigo-diario.mp4" mediaType="video" playbackRate={0.68} palette="night" motif="still" voice="scene-03.mp3" captions={[{ text: 'Reconocer un error está bien. Lo que te desgasta es convertir ese recuerdo en un castigo que repetís todos los días.', speechSeconds: 7.68 }]} />
        </Series.Sequence>
        <Series.Sequence name="04 Aprender · no condenarte" durationInFrames={201} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="Aprender ≠ condenarte." asset="04-aprender-vs-castigarte.png" mediaType="image" palette="night" motif="split" voice="scene-04.mp3" captions={[{ text: 'Una cosa es aprender de lo que hiciste. Otra muy distinta es usarlo para demostrarte que fallaste.', speechSeconds: 6.7 }]} />
        </Series.Sequence>
        <Series.Sequence name="05 Del frío a la claridad" durationInFrames={186} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="Quedate con lo aprendido." cue="LOS ESTOICOS LO VEÍAN SIMPLE" asset="05-busto-estoico.mp4" mediaType="video" playbackRate={0.84} palette="dawn" motif="statue" voice="scene-05.mp3" captions={[{ text: 'Los estoicos lo veían simple: si no podés cambiar lo que pasó, decidí qué hacés con lo que aprendiste.', speechSeconds: 6.19 }]} />
        </Series.Sequence>
        <Series.Sequence name="06 Amanecer · una pregunta nueva" durationInFrames={374} premountFor={fps}>
          <Scene showSafeArea={showSafeArea} title="El pasado ya pasó." asset="06-amanecer-preguntas.mp4" mediaType="video" playbackRate={0.42} palette="dawn" motif="sea" voice="scene-06a.mp3" finalQuestions ctaFromSeconds={9.15} captions={[
            { text: 'Así que la próxima vez, no te preguntes: ¿cómo pude hacer eso? Preguntate: ¿qué puedo hacer hoy para no repetirlo? Esa pequeña diferencia…', speechSeconds: 10.08, holdSeconds: 0.5 },
            { text: 'Cambia todo.', startSeconds: 10.58, speechSeconds: 1.87 },
          ]} />
        </Series.Sequence>
        <Series.Sequence name="07 Cierre de marca · círculo rojo ECR" durationInFrames={81} premountFor={fps}>
          <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
            <Video name="Animación · círculo rojo ECR" src={staticFile('assets/07-cierre-ecr-circulo-rojo.mp4')} trimBefore={1.4 * fps} playbackRate={1.4} muted premountFor={fps} objectFit="cover" style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', top: '43%', width: '100%', textAlign: 'center', color: '#fff', fontSize: 84, fontWeight: 750, letterSpacing: 18, textIndent: 18, textShadow: '0 3px 16px rgba(0,0,0,.3)', opacity: logoOpacity }}>ECR</div>
            <div style={{ position: 'absolute', top: '53%', width: '100%', textAlign: 'center', color: 'rgba(255,255,255,.86)', fontSize: 23, fontWeight: 600, letterSpacing: 4, textShadow: '0 2px 12px rgba(0,0,0,.4)', opacity: logoOpacity }}>EL CÍRCULO ROJO</div>
          </AbsoluteFill>
        </Series.Sequence>
      </Series>

      <Audio name="Música · piano ambiental ECR" src={staticFile('audio/ecr-ambient-piano.wav')} volume={0.34} premountFor={fps} />
    </AbsoluteFill>
  );
};
