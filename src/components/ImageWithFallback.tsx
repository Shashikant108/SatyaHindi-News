import { ImgHTMLAttributes } from "react";

interface UserImageWithFallbackProps {
  src: string;
  alt?: string;
  key?: string;
}

interface ImageWithFallbackProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

export const UserImageWithFallback = ({
  src,
  alt,
  key,
}: UserImageWithFallbackProps) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.onerror = null;
    target.src = "/images/fallback-user.png";
  };

  return (
    <img
      src={src}
      alt={alt || ""}
      onError={handleError}
      key={key}
      className="w-11 h-11 rounded-md object-cover"
      loading="lazy"
    />
  );
};

export const ImageWithFallback = ({
  src,
  alt = "",
  fallbackSrc = "/images/fallback-user.png",
  className = "w-9 h-9 rounded-md object-cover",
  ...props
}: ImageWithFallbackProps) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.onerror = null;
    target.src = fallbackSrc;
  };

  return (
    <img
    loading="lazy"
      src={src}
      alt={alt}
      onError={handleError}
      className={className}
      {...props} // Spread all other props
    />
  );
};
