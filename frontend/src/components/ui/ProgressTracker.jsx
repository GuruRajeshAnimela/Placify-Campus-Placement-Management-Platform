import { motion } from 'motion/react';
import { Check, Circle, X, Calendar, Clock } from 'lucide-react';

export function ProgressTracker({ stages = [], orientation = 'vertical' }) {
  if (!stages.length) {
    return (
      <p className="text-xs text-[#6E7681]">No recruitment stages configured for this drive.</p>
    );
  }

  const completedCount = stages.filter((s) => s.status === 'COMPLETED').length;
  const percent = Math.round((completedCount / stages.length) * 100);

  if (orientation === 'horizontal') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#8B949E]">Recruitment Progress</span>
          <span className="font-medium text-[#9EFF00]">
            {completedCount}/{stages.length} stages completed
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#252A32] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#84F40C]"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1">
          {stages.map((stage) => {
            const isDone = stage.status === 'COMPLETED';
            const isCurrent = stage.status === 'CURRENT';
            const isRejected = stage.status === 'REJECTED';
            return (
              <div
                key={stage.id || stage.stageOrder}
                className={`rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                  isCurrent
                    ? 'border-[#84F40C]/60 bg-[#84F40C]/10 text-[#9EFF00]'
                    : isDone
                    ? 'border-[#84F40C]/25 bg-[#1C2026] text-white'
                    : isRejected
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                    : 'border-[#252A32] bg-[#121417] text-[#6E7681]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {isDone && <Check className="h-3.5 w-3.5 text-[#84F40C] shrink-0" />}
                  {isCurrent && (
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9EFF00] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#9EFF00]" />
                    </span>
                  )}
                  {isRejected && <X className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                  {!isDone && !isCurrent && !isRejected && (
                    <Circle className="h-3 w-3 text-[#6E7681] shrink-0" />
                  )}
                  <span className="truncate font-medium">{stage.stageName}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#8B949E]">Stage Progression</span>
          <span className="font-medium text-[#9EFF00]">{percent}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#252A32] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#84F40C]"
          />
        </div>
      </div>

      <div className="relative space-y-4 pl-2">
        {stages.map((stage, idx) => {
          const isDone = stage.status === 'COMPLETED';
          const isCurrent = stage.status === 'CURRENT';
          const isRejected = stage.status === 'REJECTED';
          const isLast = idx === stages.length - 1;

          return (
            <motion.div
              key={stage.id || stage.stageOrder}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="relative flex gap-4"
            >
              {!isLast && (
                <div
                  className={`absolute left-[11px] top-6 bottom-[-20px] w-[2px] ${
                    isDone ? 'bg-[#84F40C]/50' : 'bg-[#252A32]'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  isDone
                    ? 'border-[#84F40C] bg-[#84F40C]/15 text-[#9EFF00]'
                    : isCurrent
                    ? 'border-[#9EFF00] bg-[#9EFF00]/15 text-[#9EFF00] shadow-[0_0_12px_rgba(158,255,0,0.3)]'
                    : isRejected
                    ? 'border-rose-500 bg-rose-500/15 text-rose-400'
                    : 'border-[#252A32] bg-[#121417] text-[#6E7681]'
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isRejected ? (
                  <X className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <span className="h-2 w-2 rounded-full bg-[#9EFF00]" />
                ) : (
                  <span className="text-[10px] font-medium">{stage.stageOrder}</span>
                )}
              </div>

              <div
                className={`flex-1 rounded-xl border p-3.5 ${
                  isCurrent
                    ? 'border-[#84F40C]/45 bg-[#1C2026]'
                    : 'border-[#252A32] bg-[#121417]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        isCurrent
                          ? 'text-[#9EFF00]'
                          : isDone
                          ? 'text-white'
                          : isRejected
                          ? 'text-rose-300'
                          : 'text-[#8B949E]'
                      }`}
                    >
                      {stage.stageOrder}. {stage.stageName}
                    </span>
                    {isCurrent && (
                      <span className="rounded bg-[#84F40C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#9EFF00]">
                        CURRENT STAGE
                      </span>
                    )}
                  </div>
                  {stage.completedAt && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#8B949E]">
                      <Clock className="h-3 w-3 text-[#84F40C]" />
                      Completed {new Date(stage.completedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {(stage.scheduledDate || stage.interviewDetails) && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#8B949E]">
                    {stage.scheduledDate && (
                      <span className="inline-flex items-center gap-1 text-white/90">
                        <Calendar className="h-3.5 w-3.5 text-[#84F40C]" />
                        {stage.scheduledDate}
                      </span>
                    )}
                    {stage.interviewDetails && (
                      <span className="text-[#8B949E]">{stage.interviewDetails}</span>
                    )}
                  </div>
                )}

                {stage.remarks && (
                  <p className="mt-2 text-xs text-[#8B949E] border-t border-[#252A32] pt-2">
                    {stage.remarks}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
