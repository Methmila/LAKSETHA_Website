import { Play } from "lucide-react";
import { getYouTubeThumbnail, getYouTubeVideoId } from "@/lib/media";

export function MediaThumbnail({
  imageUrl,
  videoUrl,
  mediaType,
  title,
  className = "",
}: {
  imageUrl?: string | null;
  videoUrl?: string | null;
  mediaType?: "image" | "video" | null;
  title: string;
  className?: string;
}) {
  const youtubeId = videoUrl ? getYouTubeVideoId(videoUrl) : null;
  const source =
    imageUrl ||
    (youtubeId ? getYouTubeThumbnail(videoUrl || "") : null) ||
    (mediaType === "video" ? undefined : undefined);

  return (
    <div className={`relative overflow-hidden bg-secondary ${className}`}>
      {source ? (
        <img src={source} alt={title} className="h-full w-full object-cover" />
      ) : mediaType === "video" && videoUrl ? (
        <video
          src={videoUrl}
          muted
          preload="metadata"
          className="h-full w-full object-cover"
        />
      ) : null}
      {mediaType === "video" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
          <span className="flex size-12 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg">
            <Play className="size-5 fill-current" />
          </span>
        </div>
      )}
    </div>
  );
}

export function MediaPlayer({
  imageUrl,
  videoUrl,
  title,
}: {
  imageUrl?: string | null;
  videoUrl: string;
  title: string;
}) {
  const youtubeId = getYouTubeVideoId(videoUrl);
  if (youtubeId) {
    return (
      <iframe
        className="aspect-video w-full rounded-2xl"
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <video
      src={videoUrl}
      controls
      playsInline
      preload="metadata"
      poster={imageUrl || undefined}
      className="max-h-[70vh] w-full rounded-2xl bg-black"
    />
  );
}
