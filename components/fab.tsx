import Link from "next/link";

interface FabProps {
  href: string;
  label?: string;
}

export function Fab({ href, label = "添加日程" }: FabProps) {
  return (
    <Link
      href={href}
      className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-300 transition hover:bg-indigo-700 active:scale-95 max-w-lg:left-auto max-w-lg:right-[calc(50%-min(50%,16rem)+1rem)]"
      style={{
        right: "max(1rem, calc(50% - 16rem + 1rem))",
      }}
      aria-label={label}
    >
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" d="M12 5v14M5 12h14" />
      </svg>
    </Link>
  );
}
