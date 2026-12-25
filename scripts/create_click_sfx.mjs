import { writeFileSync } from 'node:fs';

const sampleRate = 44100;
const duration = 0.11;
const sampleCount = Math.floor(sampleRate * duration);
const data = Buffer.alloc(sampleCount * 2);
for (let i = 0; i < sampleCount; i++) {
  const t = i / sampleRate;
  const envelope = Math.exp(-t * 38);
  const sample = Math.sin(2 * Math.PI * 1380 * t) * envelope * 0.32;
  data.writeInt16LE(Math.round(sample * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
writeFileSync(new URL('../public/audio/click-suscribite.wav', import.meta.url), Buffer.concat([header, data]));
