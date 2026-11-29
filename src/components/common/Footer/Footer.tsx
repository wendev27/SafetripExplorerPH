import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-brand-900/20 bg-brand-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="max-w-sm">
          <Link href="/" className="text-xl font-bold tracking-tight">SafeTrip Explorer</Link>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Discover trusted destinations and meaningful experiences across the Philippines.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-col gap-3 text-sm text-white/75">
          <span className="font-semibold uppercase tracking-wider text-white/50">Explore</span>
          <Link href="/#gallery" className="hover:text-white">Destinations</Link>
          <Link href="/extra/about" className="hover:text-white">About SafeTrip</Link>
          <Link href="/extra/contact" className="hover:text-white">Contact</Link>
        </nav>
        <div className="max-w-xs text-sm text-white/70">
          <p className="font-semibold text-white">Travel with confidence</p>
          <p className="mt-2 leading-6">Plan your next Philippine adventure with clear information and trusted local experiences.</p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/55">
        © {new Date().getFullYear()} SafeTrip Explorer PH. All rights reserved.
      </div>
    </footer>
  );
}
