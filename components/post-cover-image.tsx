"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

type PostCoverImageProps = Omit<ImageProps, "src" | "onError"> & {
  src: string;
  fallbackSrc: string;
};

export function PostCoverImage({ src, fallbackSrc, ...props }: PostCoverImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return <Image {...props} src={currentSrc} alt={props.alt || ""} onError={() => setCurrentSrc(fallbackSrc)} />;
}
