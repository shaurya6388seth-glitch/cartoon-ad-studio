import React from "react";
import { Audio, staticFile } from "remotion";

export interface AudioTrackProps {
  file: string | null;
  enabled: boolean;
  volume?: number;
}

export const AudioTrack: React.FC<AudioTrackProps> = ({ file, enabled, volume = 0.85 }) => {
  if (!enabled || !file) {
    return null;
  }

  return <Audio src={staticFile(file)} volume={volume} />;
};
