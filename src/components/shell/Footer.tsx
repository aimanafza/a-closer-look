import Link from "next/link";

export const DISCLAIMER =
  "Unofficial concept, not affiliated with The Metropolitan Museum of Art. Images from The Met Open Access (CC0).";

export function Footer() {
  return (
    <footer className="mt-[72px] border-t border-line pb-[calc(60px+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-5 py-8 text-[13px] text-muted md:flex-row md:items-center md:justify-between">
        <p>{DISCLAIMER}</p>
        <Link href="/about" className="font-medium text-ink-2 hover:text-ink">
          About and sources
        </Link>
      </div>
    </footer>
  );
}
