import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { VideoSources } from '@/components/motion/VideoBackground';

const VIDEO_DIR = path.join(process.cwd(), 'public', 'media', 'video');

function exists(file: string) {
  try {
    return fs.existsSync(path.join(VIDEO_DIR, file));
  } catch {
    return false;
  }
}

const fallbackPoster = {
  hero: '/media/office/office-02-lounge-workspace.jpg',
  about: '/media/office/office-01-director-desk.jpg',
} as const;

/**
 * Higgsfield loops (06-HIGGSFIELD-ASSETS.md). When the files are dropped into
 * public/media/video they are picked up automatically at build time; until then the
 * office photo is used with the Ken Burns fallback.
 */
export function getBackground(name: 'hero' | 'about'): {
  poster: string;
  video: VideoSources | null;
} {
  if (!exists(`${name}-desktop.mp4`)) return { poster: fallbackPoster[name], video: null };
  const src = (variant: 'desktop' | 'mobile') => ({
    mp4: `/media/video/${name}-${variant}.mp4`,
    ...(exists(`${name}-${variant}.webm`) ? { webm: `/media/video/${name}-${variant}.webm` } : {}),
  });
  return {
    poster: exists(`${name}-desktop-poster.jpg`)
      ? `/media/video/${name}-desktop-poster.jpg`
      : fallbackPoster[name],
    video: {
      desktop: src('desktop'),
      ...(exists(`${name}-mobile.mp4`) ? { mobile: src('mobile') } : {}),
    },
  };
}
