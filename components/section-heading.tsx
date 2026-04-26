type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, className = "" }: SectionHeadingProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {eyebrow && (
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-orange-600">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="max-w-2xl text-lg text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

