import React from 'react';
import { Composition, Folder } from 'remotion';
import { ReelPasado, ReelPasadoProps } from './ReelPasado';
import { ReelFelicidad } from './ReelFelicidad';

const defaultProps: ReelPasadoProps = {
  showSafeArea: false,
  visualMode: 'assets',
};

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Reels">
      <Composition
        id="ReelPasado"
        component={ReelPasado}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={48 * 30}
        defaultProps={defaultProps}
      />
      <Composition
        id="ReelFelicidad"
        component={ReelFelicidad}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={45 * 30}
        defaultProps={{ showSafeArea: false }}
      />
    </Folder>
  </>
);
