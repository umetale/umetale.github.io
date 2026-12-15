"use client";

export default function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-20 z-40 flex justify-center px-4">
      <div className="rounded-lg bg-inkStrong px-3.5 py-2 text-[12px] font-medium text-white shadow-pop animate-pop-in">
        {message}
      </div>
    </div>
  );
}
