interface Props {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}

export default function PageHeader({ title, eyebrow, subtitle, action }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="font-serif font-bold text-[30px] md:text-[34px] leading-tight text-ink">{title}</h1>
        {subtitle && <div className="text-ink-2 text-sm mt-1.5">{subtitle}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
