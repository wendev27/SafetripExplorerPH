import { Compass, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

const teamMembers = [
  { name: "Mark Wendell M. Aquino", img: "https://scontent.fmnl4-7.fna.fbcdn.net/v/t39.30808-6/493260344_122160615110571086_4262538103597502125_n.jpg" },
  { name: "Moreno Jello", img: "https://scontent.fmnl4-2.fna.fbcdn.net/v/t39.30808-1/589017530_1470960144203081_6251310109186282458_n.jpg" },
  { name: "Princess Nicole Mercado", img: "https://scontent.fmnl4-1.fna.fbcdn.net/v/t39.30808-6/529200546_763762896594007_479117549778957720_n.jpg" },
  { name: "Prinze Muyo", img: "https://scontent.fmnl4-7.fna.fbcdn.net/v/t39.30808-1/549258337_720715894321336_8851734021799582113_n.jpg" },
];

export default function AboutPage() {
  return (
    <main className="bg-surface-muted">
      <section className="bg-brand-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-sun-300">About SafeTrip Explorer</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">A calmer, more confident way to discover the Philippines.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">SafeTrip Explorer is a web and mobile booking system created by BSIT – Mobile & Web Application students to make travel discovery more practical, personal, and trustworthy.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[{ icon: Compass, title: "Discover with clarity", text: "Browse destination details, images, amenities, and pricing in one place." }, { icon: ShieldCheck, title: "Plan with confidence", text: "Keep applications and important trip information organized through your account." }, { icon: HeartHandshake, title: "Support local experiences", text: "Make space for the places, people, and stories that make every trip meaningful." }].map(({ icon: Icon, title, text }) => <Card key={title} className="p-6"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></div><h2 className="mt-5 text-lg font-bold text-ink">{title}</h2><p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p></Card>)}
        </div>
        <div className="mt-16 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Our purpose</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink">Built as a learning project with a real traveler mindset.</h2>
            <p className="mt-5 leading-8 text-ink-muted">The platform helps travelers find available spots, view useful information, submit applications, and share reviews after their experience. It is also a practical environment for applying modern web and mobile development skills.</p>
            <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-brand-700"><Sparkles className="h-5 w-5" aria-hidden="true" /> Thoughtful details for better journeys</div>
          </div>
          <Card className="p-6"><h2 className="text-lg font-bold text-ink">What you can do</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-ink-muted"><li>Browse travel spots with images and structured details.</li><li>Review location, amenities, and pricing information.</li><li>Apply for destinations through an authenticated workflow.</li><li>Share reviews and earn loyalty points through trusted server-side actions.</li></ul></Card>
        </div>
        <section className="mt-20" aria-labelledby="team-title"><div className="text-center"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">The people behind the project</p><h2 id="team-title" className="mt-3 text-3xl font-bold text-ink">Meet the team</h2></div><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{teamMembers.map((member) => <Card key={member.name} className="overflow-hidden text-center"><ImageWithFallback src={member.img} alt={member.name} className="h-56 w-full" /><div className="p-4"><p className="font-semibold text-ink">{member.name}</p><p className="mt-1 text-xs text-ink-muted">Project team member</p></div></Card>)}</div></section>
      </div>
    </main>
  );
}
