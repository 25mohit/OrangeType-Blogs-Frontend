type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, className = "" }: SectionHeadingProps) {
  return (
    <div className={className}>
      {eyebrow && (
        <span className="text-sm font-semibold text-orange-700">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2 max-w-3xl font-display text-4xl font-bold leading-tight tracking-[-0.03em] text-stone-950 sm:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">
          {description}
        </p>
      )}
    </div>
  );
}
