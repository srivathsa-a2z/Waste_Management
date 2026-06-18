"use client";

// Kumar pops in with a speech bubble to celebrate / guide. Used at win moments.
export function KumarCheer({ message }: { message: string }) {
  return (
    <div className="cq-pop-in relative z-10 flex items-end justify-center gap-2">
      <img
        src="/assets/char/kumar.png"
        alt="Kumar"
        className="cq-bounce h-24 shrink-0 object-contain drop-shadow-lg"
      />
      <div className="mb-3 max-w-[200px] rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm font-bold text-stone-700 shadow ring-1 ring-black/5">
        {message}
      </div>
    </div>
  );
}
