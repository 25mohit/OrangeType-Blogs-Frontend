type CoverImageAttributionProps = {
  imageUrl?: string;
  credit?: string;
  creditUrl?: string;
  className?: string;
};

function isUnsplashUrl(value?: string) {
  if (!value) return false;
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === "unsplash.com" || hostname.endsWith(".unsplash.com");
  } catch {
    return false;
  }
}

export function CoverImageAttribution({ imageUrl, credit, creditUrl, className = "" }: CoverImageAttributionProps) {
  if (!credit) return null;
  const fromUnsplash = isUnsplashUrl(imageUrl) || isUnsplashUrl(creditUrl);
  const creator = creditUrl ? (
    <a className="underline hover:text-stone-800" href={creditUrl} target="_blank" rel="noopener noreferrer">
      {credit}
    </a>
  ) : credit;

  return (
    <p className={`mt-2 text-right text-xs text-stone-500 ${className}`}>
      Cover photo by {creator}
      {fromUnsplash && (
        <>
          {" "}on{" "}
          <a className="underline hover:text-stone-800" href="https://unsplash.com/?utm_source=orangetype_blogs&utm_medium=referral" target="_blank" rel="noopener noreferrer">
            Unsplash
          </a>
        </>
      )}
    </p>
  );
}
