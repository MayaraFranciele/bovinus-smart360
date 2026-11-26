export function KpiCard({
  titulo,
  valor,
  subtitulo,
  icon: Icon,
  badge,
  destaque = 'default',
  onClick,
}) {
  const accentMap = {
    default: 'border-[#eceae4] hover:border-[#dedbd3]',
    wine: 'border-red-300 bg-gradient-to-br from-white to-red-50 hover:border-red-300',
    amber: 'border-amber-200 bg-gradient-to-br from-white to-amber-50 hover:border-amber-300',
    emerald: 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50 hover:border-emerald-300',
    danger: 'border-red-300 bg-gradient-to-br from-white to-red-50 hover:border-red-300',
  };

  const iconBgMap = {
    default: 'bg-[#f3f2ee] text-[#4a4843] border-[#eceae4]',
    wine: 'bg-red-50 text-amber-700 border-red-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    danger: 'bg-red-100 text-red-700 border-red-200',
  };

  const Comp = onClick ? 'button' : 'div';

  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all ${accentMap[destaque] || accentMap.default} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#787671]">{titulo}</p>
          <p className="mt-1.5 text-xl xl:text-[22px] font-extrabold tracking-tight text-[#1c1b18] tabular-nums">{valor}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${iconBgMap[destaque] || iconBgMap.default}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitulo || badge) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eceae4] pt-2.5">
          {subtitulo && <span className="text-xs text-[#787671]">{subtitulo}</span>}
          {badge && (
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
              {badge.text}
            </span>
          )}
        </div>
      )}
    </Comp>
  );
}
