import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Play, Info } from "lucide-react";
import { getHome, getStreamingProviders } from "@/lib/tmdb.functions";
import { img, year } from "@/lib/tmdb-types";
import { Row, RowSkeleton, Rating, DataNotice, btn } from "@/components/ui-kit";
import { useProgress } from "@/lib/library";
import { useAuth } from "@/hooks/use-auth";
import { HomepagePopup } from "@/components/homepage-popup";
import { ChristmasBadge, ChristmasHeroAccent } from "@/components/christmas";
import { SEASON_ACTIVE } from "@/lib/season";

const homeQuery = queryOptions({ queryKey: ["home"], queryFn: () => getHome(), staleTime: 10 * 60_000 });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TechnoShows — Trending TV Shows to Stream" },
      { name: "description", content: "Trending, popular and newly added TV shows on TechnoShows." },
      { property: "og:title", content: "TechnoShows — Trending TV Shows" },
      { property: "og:description", content: "Discover trending and popular TV shows on TechnoShows." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  pendingComponent: () => (
    <div className="pt-16">
      <div className="skeleton h-[70vh] w-full" />
      <div className="mt-8 space-y-12"><RowSkeleton /><RowSkeleton /></div>
    </div>
  ),
  component: Home,
});

function ContinueWatching() {
  const { user } = useAuth();
  const { data } = useProgress();
  if (!user || !data?.length) return null;
  return (
    <section>
      <h2 className="mb-4 px-4 text-lg font-semibold tracking-tight md:px-10 md:text-2xl">Continue Watching</h2>
      <div className="scrollbar-none flex gap-4 overflow-x-auto px-4 pb-2 md:px-10">
        {data.map((p) => (
          <Link key={p.show_id} to="/watch/$id" params={{ id: String(p.show_id) }} search={{ s: p.season, e: p.episode }} className="group w-[260px] shrink-0 md:w-[320px]">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted shadow-card ring-1 ring-white/10 transition duration-300 group-hover:ring-white/30">
              {img(p.backdrop_path, "w780") && <img src={img(p.backdrop_path, "w780")!} alt="" loading="lazy" className="h-full w-full object-cover" />}
              <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition group-hover:opacity-100"><span className="glass-chip flex h-14 w-14 items-center justify-center rounded-full"><Play className="h-6 w-6 fill-current" /></span></div>
            </div>
            <p className="mt-2 truncate text-sm font-medium">{p.title}</p>
            <p className="truncate text-xs text-muted-foreground">S{p.season} · E{p.episode}{p.episode_name ? ` — ${p.episode_name}` : ""}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function BrowseByPlatform() {
  const { data, isLoading } = useQuery({ queryKey: ["streaming-providers", "IN"], queryFn: () => getStreamingProviders(), staleTime: 60 * 60_000 });
  if (isLoading) return <section className="px-4 md:px-10"><h2 className="mb-4 text-lg font-semibold tracking-tight md:text-2xl">Browse by platform</h2><div className="flex gap-3 overflow-hidden">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-[84px] w-[84px] shrink-0 rounded-3xl" />)}</div></section>;
  if (!data?.ok || !data.results.length) return null;
  return <section className="px-4 md:px-10"><h2 className="mb-4 text-lg font-semibold tracking-tight md:text-2xl">Browse by platform</h2><div className="scrollbar-none flex gap-3 overflow-x-auto px-1 pb-3 pt-1">{data.results.map((provider) => <Link key={provider.provider_id} to="/platforms/$providerId" params={{ providerId: String(provider.provider_id) }} search={{ name: provider.provider_name }} aria-label={"Browse shows on " + provider.provider_name} title={provider.provider_name} className="glass-btn group flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-3xl p-2.5 hover:-translate-y-1"><img src={"https://image.tmdb.org/t/p/w185" + provider.logo_path} alt={provider.provider_name} loading="lazy" className="max-h-full max-w-full rounded-2xl object-contain" /></Link>)}</div></section>;
}

function Home() {
  const { data } = useSuspenseQuery(homeQuery);
  if (!data.ok) return <div className="px-4 pt-32"><DataNotice reason={data.reason} /></div>;
  const hero = data.trending.find((s) => s.backdrop_path) ?? data.trending[0];
  return (
    <>
      <HomepagePopup />
      {hero && (
        <section className="relative h-[84vh] min-h-[580px] w-full overflow-hidden">
          <img src={img(hero.backdrop_path, "original") ?? ""} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="bg-hero-fade absolute inset-0" />
          {SEASON_ACTIVE && <ChristmasHeroAccent />}
          <div className="relative mx-auto flex h-full max-w-[1500px] flex-col justify-end px-4 pb-14 md:px-10 md:pb-24">
            {SEASON_ACTIVE && <ChristmasBadge />}
            <div className="glass glass-sheen max-w-2xl rounded-[28px] p-6 md:p-9">
              <p className="glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/90">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />#1 Trending this week
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] md:text-6xl">{hero.name}</h1>
              <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
                <span>{year(hero.first_air_date)}</span><span>•</span><Rating value={hero.vote_average} />
              </div>
              <p className="mt-4 line-clamp-3 max-w-xl text-sm text-foreground/80 md:text-base">{hero.overview}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/watch/$id" params={{ id: String(hero.id) }} className={btn.primary}><Play className="h-4 w-4 fill-current" />Watch Now</Link>
                <Link to="/show/$id" params={{ id: String(hero.id) }} className={btn.ghost}><Info className="h-4 w-4" />Details</Link>
              </div>
            </div>
          </div>
        </section>
      )}
      <div className="relative z-10 -mt-6 space-y-12">
        <ContinueWatching />
        <BrowseByPlatform />
        <Row title="Trending" shows={data.trending} />
        <Row title="Popular Shows" shows={data.popular} />
        <Row title="Recently Added" shows={data.recent} />
        <Row title="Recommended" shows={data.recommended} />
      </div>
    </>
  );
}

