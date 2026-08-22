'use client';

export function ConversationListSkeleton() {
  return (
    <div className="p-2 space-y-1 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 px-3.5 py-3 mx-2 my-0.5 rounded-xl bg-bg-subtle/30"
        >
          {/* Avatar Skeleton */}
          <div className="h-11 w-11 rounded-full bg-border/50 shrink-0" />

          {/* Text lines */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div
                className="h-3.5 bg-border/60 rounded-md"
                style={{ width: `${40 + (i % 3) * 20}%` }}
              />
              <div className="h-2.5 w-12 bg-border/40 rounded-md shrink-0" />
            </div>
            <div
              className="h-3 bg-border/40 rounded-md"
              style={{ width: `${60 + (i % 2) * 25}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
