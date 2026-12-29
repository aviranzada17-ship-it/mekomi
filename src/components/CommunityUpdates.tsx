import { communityUpdates } from "../data/communityUpdates";

export function CommunityUpdates() {
  if (communityUpdates.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 pt-6">
      <div className="scroll-snap-x flex gap-3 overflow-x-auto pb-1">
        {communityUpdates.map((u) => (
          <div
            key={u.id}
            className="flex w-72 shrink-0 gap-3 rounded-2xl bg-surface p-3 shadow-soft"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/20 text-lg">
              {u.icon}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink">{u.title}</div>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted">{u.body}</p>
              <div className="mt-1 text-[11px] font-semibold text-spring">{u.source}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
