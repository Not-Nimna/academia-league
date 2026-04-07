"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const AvatarContext = React.createContext<{
  imageLoaded: boolean;
  setImageLoaded: (loaded: boolean) => void;
} | null>(null);

function Avatar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [imageLoaded, setImageLoaded] = React.useState(false);

  return (
    <AvatarContext.Provider value={{ imageLoaded, setImageLoaded }}>
      <div
        className={cn(
          "relative flex size-8 shrink-0 overflow-hidden rounded-full",
          className,
        )}
        data-slot="avatar"
        {...props}
      />
    </AvatarContext.Provider>
  );
}

function AvatarImage({
  alt = "",
  className,
  onError,
  onLoad,
  src,
  ...props
}: React.ComponentProps<"img">) {
  const context = React.useContext(AvatarContext);

  if (!src) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      className={cn(
        "aspect-square size-full object-cover",
        !context?.imageLoaded ? "hidden" : "",
        className,
      )}
      data-slot="avatar-image"
      onError={(event) => {
        context?.setImageLoaded(false);
        onError?.(event);
      }}
      onLoad={(event) => {
        context?.setImageLoaded(true);
        onLoad?.(event);
      }}
      src={src}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const context = React.useContext(AvatarContext);

  return (
    <div
      className={cn(
        "bg-muted flex size-full items-center justify-center rounded-full",
        context?.imageLoaded ? "hidden" : "",
        className,
      )}
      data-slot="avatar-fallback"
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback };
