import Image from 'next/image';
import { VideoBackground, type VideoSources } from '@/components/motion/VideoBackground';

/** Poster/still rendered on the server (LCP, preloaded) + client video/Ken Burns layer. */
export function BackgroundMedia({
  poster,
  video,
  labels,
  objectPosition = '50% 50%',
}: {
  poster: string;
  video: VideoSources | null;
  labels: { pause: string; play: string };
  objectPosition?: string;
}) {
  return (
    <VideoBackground
      video={video}
      labels={labels}
      objectPosition={objectPosition}
      poster={
        <Image
          src={poster}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={70}
          className="object-cover"
          style={{ objectPosition }}
        />
      }
    />
  );
}
