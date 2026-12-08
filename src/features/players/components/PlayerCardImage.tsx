import Image, { getImageProps } from "next/image";

interface PlayerCardImageProps {
  src: string | null;
  playerName: string;
  preload?: boolean;
  fillCard?: boolean;
  overlayCard?: boolean;
}

export default function PlayerCardImage({
  src,
  playerName,
  preload = false,
  fillCard = false,
  overlayCard = false,
}: PlayerCardImageProps) {
  const showPlayerImage = Boolean(src);

  if (fillCard && overlayCard) {
    // The directory uses a fixed-width slot, so two density candidates suffice.
    const { props } = getImageProps({
      src: src || "/images/player-placeholder.png",
      alt: src ? playerName + " profile" : "",
      width: 96,
      height: 112,
      loading: preload ? "eager" : "lazy",
      fetchPriority: preload ? "high" : undefined,
    });

    return (
      <div className="absolute inset-y-0 right-0 w-24">
        {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps supplies optimized sources. */}
        <img
          {...props}
          alt={props.alt}
          aria-hidden={!src || undefined}
          className="absolute inset-0 size-full object-cover object-center"
        />
      </div>
    );
  }

  if (fillCard) {
    return (
      <div className="relative w-24 min-h-28 shrink-0 self-stretch">
        <Image
          src={showPlayerImage ? src! : "/images/player-placeholder.png"}
          alt={showPlayerImage ? `${playerName} profile` : ""}
          fill
          sizes="96px"
          aria-hidden={showPlayerImage ? undefined : "true"}
          preload={preload}
          fetchPriority={preload ? "high" : "auto"}
          className="object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div className="relative ml-auto h-14 w-12 shrink-0 overflow-hidden">
      <Image
        src="/images/player-placeholder.png"
        alt=""
        fill
        sizes="48px"
        aria-hidden="true"
        className="object-contain"
      />

      {showPlayerImage && (
        <Image
          src={src!}
          alt={`${playerName} profile`}
          fill
          sizes="48px"
          preload={preload}
          fetchPriority={preload ? "high" : "auto"}
          className="object-contain"
        />
      )}
    </div>
  );
}
