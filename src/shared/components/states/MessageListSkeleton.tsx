'use client';

export function MessageListSkeleton() {
  const bubbleConfigs = [
    { isOutgoing: false, width: 'w-48', height: 'h-12' },
    { isOutgoing: true, width: 'w-64', height: 'h-14' },
    { isOutgoing: false, width: 'w-72', height: 'h-16' },
    { isOutgoing: false, width: 'w-40', height: 'h-10' },
    { isOutgoing: true, width: 'w-56', height: 'h-12' },
    { isOutgoing: true, width: 'w-72', height: 'h-14' },
    { isOutgoing: false, width: 'w-60', height: 'h-12' },
  ];

  return (
    <div className="flex-1 p-6 space-y-4 animate-pulse flex flex-col justify-end">
      {bubbleConfigs.map((bubble, i) => (
        <div
          key={i}
          className={`flex w-full ${bubble.isOutgoing ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={[
              'rounded-2xl p-4',
              bubble.width,
              bubble.height,
              bubble.isOutgoing
                ? 'bg-border/40 rounded-br-sm'
                : 'bg-bg-subtle/70 rounded-bl-sm border border-border/30',
            ].join(' ')}
          >
            <div className="space-y-2">
              <div className="h-2.5 bg-border/60 rounded-full w-full" />
              <div className="h-2.5 bg-border/40 rounded-full w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
