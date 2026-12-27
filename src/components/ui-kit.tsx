import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Star, User as UserIcon, KeyRound, Menu, X } from "lucide-react";
import mark from "@/assets/mark.png";
import { img, year, type Show, type TmdbFailure } from "@/lib/tmdb-types";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

/** Button looks. The surfaces themselves (primary-glass, glass-btn) live in styles.css. */
export const btn = {
  primary: "primary-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold",
  ghost: "glass-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-foreground",
  icon: "glass-btn inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground",
};

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="TechnoShows home">
      <img src={mark} alt="" width={28} height={28} className="h-7 w-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]" />
      <span className="font-display text-lg font-bold tracking-tight">Techno<span className="text-primary">Shows</span></span>
    </Link>
  );
}

const navLink =
  "rounded-full px-4 py-2 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground " +
  "data-[status=active]:bg-white/10 data-[status=active]:font-semibold data-[status=active]:text-foreground " +
  "data-[status=active]:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]";

export function Header() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 20);
    f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, []);
  const nav = [{ to: "/", label: "Home" }, { to: "/search", label: "Browse" }, { to: "/my-list", label: "My List" }] as const;
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div data-scrolled={scrolled} className="glass glass-sheen glass-header mx-auto flex h-16 max-w-[1460px] items-center gap-4 rounded-full pl-5 pr-2.5 md:gap-6 md:pl-7 md:pr-3">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className={navLink} activeOptions={{ exact: true }}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/search" className={btn.icon} aria-label="Search"><Search className="h-4 w-4" /></Link>
          {user ? (
            <button className="glass-btn hidden rounded-full px-5 py-2.5 text-sm font-semibold md:block" onClick={() => supabase.auth.signOut()}>Sign out</button>
          ) : (
            <Link to="/auth" className="primary-glass hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold md:flex"><UserIcon className="h-3.5 w-3.5" />Sign in</Link>
          )}
          <button className={`${btn.icon} md:hidden`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
        </div>
      </div>
      {open && (
        <nav className="glass glass-sheen mx-auto mt-2 flex max-w-[1460px] flex-col gap-1 rounded-3xl p-2 md:hidden">
          {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 hover:bg-white/10">{n.label}</Link>)}
          {user ? <button className="rounded-2xl px-4 py-3 text-left hover:bg-white/10" onClick={() => supabase.auth.signOut()}>Sign out</button>
            : <Link to="/auth" onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 font-semibold text-primary hover:bg-white/10">Sign in</Link>}
        </nav>
      )}
    </header>
  );
}

export function Rating({ value }: { value: number }) {
  return <span className="inline-flex items-center gap-1 text-gold"><Star className="h-3.5 w-3.5 fill-current" />{value ? value.toFixed(1) : "N/A"}</span>;
}

export function ShowCard({ show }: { show: Pick<Show, "id" | "name" | "poster_path"> & Partial<Show> }) {
  const src = img(show.poster_path, "w342");
  return (
    <Link to="/show/$id" params={{ id: String(show.id) }} className="group block w-[140px] shrink-0 snap-start rounded-2xl sm:w-[170px] lg:w-[190px]">
      <div className="poster-card relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted shadow-card ring-1 ring-white/10 group-focus-visible:ring-primary md:group-hover:-translate-y-1.5">
        {src ? <img src={src} alt={show.name} loading="lazy" className="h-full w-full object-cover transition duration-500 md:group-hover:scale-[1.04]" />
          : <div className="flex h-full items-center justify-center p-3 text-center text-xs text-muted-foreground">{show.name}</div>}
        {show.vote_average != null && <div className="glass-chip absolute left-2 top-2 rounded-full px-2 py-1 text-[11px] font-semibold"><Rating value={show.vote_average} /></div>}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]" />
      </div>
      <p className="mt-2.5 truncate text-sm font-medium">{show.name}</p>
      {show.first_air_date !== undefined && <p className="text-xs text-muted-foreground">{year(show.first_air_date)}</p>}
    </Link>
  );
}

export function Row({ title, shows }: { title: string; shows: Show[] }) {
  const ref = useRef<HTMLDivElement>(null);
  if (!shows.length) return null;
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="group/row relative">
      <div className="mb-4 flex items-center justify-between px-4 md:px-10">
        <h2 className="text-lg font-semibold tracking-tight md:text-2xl">{title}</h2>
        <div className="hidden gap-2 md:flex">
          <button className={btn.icon} onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`}><ChevronLeft className="h-4 w-4" /></button>
          <button className={btn.icon} onClick={() => scroll(1)} aria-label={`Scroll ${title} right`}><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={ref} className="scrollbar-none flex snap-x gap-3 overflow-x-auto px-4 pb-3 pt-1 md:gap-4 md:px-10">
        {shows.map((s) => <ShowCard key={s.id} show={s} />)}
      </div>
    </section>
  );
}

export function RowSkeleton() {
  return (
    <div className="px-4 md:px-10">
      <div className="skeleton mb-4 h-6 w-40 rounded-full" />
      <div className="flex gap-4 overflow-hidden">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-[2/3] w-[140px] shrink-0 rounded-2xl sm:w-[170px] lg:w-[190px]" />)}</div>
    </div>
  );
}

const messages: Record<TmdbFailure, { title: string; body: string }> = {
  not_configured: { title: "Show data isn't connected yet", body: "Add a free TMDB API key to load real shows, search, seasons and episodes." },
  bad_key: { title: "The TMDB key was rejected", body: "The saved key appears invalid. Replace it with a valid TMDB API key or read token." },
  not_found: { title: "Show not found", body: "We couldn't find this show. It may have been removed." },
  error: { title: "Couldn't reach the show catalogue", body: "TMDB didn't respond. Please try again in a moment." },
};

export function DataNotice({ reason }: { reason: TmdbFailure }) {
  const m = messages[reason];
  return (
    <div className="glass glass-sheen mx-auto max-w-xl rounded-3xl p-8 text-center md:p-10">
      <span className="glass-chip mx-auto flex h-14 w-14 items-center justify-center rounded-full"><KeyRound className="h-6 w-6 text-primary" /></span>
      <h2 className="mt-5 text-xl font-semibold">{m.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{m.body}</p>
      {/* There is no /setup route; send people home instead of to a dead link. */}
      {(reason === "not_found" || reason === "not_configured" || reason === "bad_key") && <Link to="/" className={`${btn.ghost} mt-6`}>Back home</Link>}
    </div>
  );
}
