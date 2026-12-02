export function BrandMark({ university, size = 'md', showTagline = false }) {
  const shortName = university?.shortName || 'UNIVERSITY';
  const logoUrl = university?.logoUrl;

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`flex items-center justify-center rounded-lg border border-[#252A32] bg-[#1C2026] shrink-0 ${
          size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
        }`}
      >
        <div className="h-2.5 w-2.5 rounded-xs bg-[#84F40C] shadow-[0_0_10px_rgba(132,244,12,0.5)]" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`font-semibold tracking-tight text-white ${
              size === 'lg' ? 'text-base' : 'text-sm'
            }`}
          >
            PLACIFY
          </span>
          <span className="text-[#6E7681] text-xs font-medium">×</span>
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={shortName}
              className="h-4 w-4 rounded-sm object-contain"
            />
          ) : null}
          <span
            className={`font-semibold tracking-wide text-[#9EFF00] truncate ${
              size === 'lg' ? 'text-sm' : 'text-xs'
            }`}
          >
            {shortName}
          </span>
        </div>
        {showTagline && university?.name && (
          <p className="text-[11px] text-[#6E7681] truncate max-w-[260px]">
            {university.name}
          </p>
        )}
      </div>
    </div>
  );
}
