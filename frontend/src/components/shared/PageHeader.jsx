export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="font-display font-bold text-2xl text-text-primary tracking-tight">{title}</h1>
        {subtitle && <p className="text-text-secondary text-sm mt-1 font-body">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
