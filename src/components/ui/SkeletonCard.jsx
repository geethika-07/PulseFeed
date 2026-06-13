export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl overflow-hidden border border-ink-100">
      <div className="shimmer aspect-[16/9] bg-ink-100" />
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="shimmer h-3 w-16 rounded" />
          <div className="shimmer h-3 w-12 rounded" />
        </div>
        <div className="space-y-1.5">
          <div className="shimmer h-4 rounded w-full" />
          <div className="shimmer h-4 rounded w-4/5" />
        </div>
        <div className="space-y-1.5">
          <div className="shimmer h-3 rounded w-full" />
          <div className="shimmer h-3 rounded w-3/4" />
        </div>
        <div className="flex justify-between pt-2 border-t border-ink-50">
          <div className="shimmer h-7 w-24 rounded-lg" />
          <div className="shimmer h-7 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
