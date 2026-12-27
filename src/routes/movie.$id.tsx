import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Play, ExternalLink, Maximize, LoaderCircle } from "lucide-react";
import { getMovie } from "@/lib/tmdb.functions";
import { img, year } from "@/lib/tmdb-types";
import { providers, isSafeEmbedUrl } from "@/lib/providers";
import { DataNotice, Rating, btn } from "@/components/ui-kit";

export const Route = createFileRoute("/movie/$id")({
  loader: async ({ context, params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) throw notFound();
    return getMovie({ data: { id } });
  },
  head: ({ loaderData }) => {
    const movie = loaderData?.ok ? loaderData.movie : null;
    const title = movie ? `Watch ${movie.title} — TechnoShows` : "Watch Movie — TechnoShows";
    return {
      meta: [
        { title },
        { name: "description", content: movie?.overview?.slice(0, 155) || "Watch movies on TechnoShows." },
      ],
    };
  },
  component: MoviePage,
});

function MoviePage() {
  const data = Route.useLoaderData();
  const [providerId, setProviderId] = useState("vidrift");
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // All hooks must run on every render, so derive values null-safely here and
  // only branch to the error notice after the last hook has been called.
  const movie = data.ok ? data.movie : null;
  const selectedProvider = providers.find((provider) => provider.id === providerId) ?? providers[0] ?? null;
  const url = movie ? selectedProvider?.buildEmbedUrl(movie.id, 0, 1, "movie", "eng") ?? null : null;
  const valid = url ? isSafeEmbedUrl(url) : false;

  useEffect(() => {
    if (!url || !valid || loaded || failed) return;
    const timeout = window.setTimeout(() => setFailed(true), 25000);
    return () => window.clearTimeout(timeout);
  }, [url, valid, loaded, failed, attempt]);

  if (!data.ok || !movie) return <div className="px-4 pt-32"><DataNotice reason={data.ok ? "error" : data.reason} /></div>;

  const changeProvider = (nextProviderId: string) => {
    setProviderId(nextProviderId);
    setLoaded(false);
    setFailed(false);
    setAttempt((value) => value + 1);
  };
  const retry = () => {
    setLoaded(false);
    setFailed(false);
    setAttempt((value) => value + 1);
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 pt-24 md:px-10">
      <div className="glass glass-sheen flex flex-col gap-5 rounded-[28px] p-5 sm:flex-row md:p-6">
        {movie.poster_path && <img src={img(movie.poster_path, "w342")!} alt={movie.title} className="hidden w-32 rounded-2xl shadow-card ring-1 ring-white/15 sm:block" />}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold md:text-4xl">{movie.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>{year(movie.release_date)}</span><span>•</span><Rating value={movie.vote_average} />
            {movie.runtime ? <><span>•</span><span>{movie.runtime} min</span></> : null}
          </div>
          {movie.genres?.length ? <p className="mt-2 text-sm text-muted-foreground">{movie.genres.map((genre) => genre.name).join(", ")}</p> : null}
          <p className="mt-3 max-w-3xl text-sm text-foreground/80">{movie.overview || "No overview available."}</p>
        </div>
      </div>

      <section id="player" className="group relative mt-8 aspect-video w-full overflow-hidden rounded-3xl bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-2">
          {providers.map((provider) => (
            <button
              key={provider.id}
              type="button"
              onClick={() => changeProvider(provider.id)}
              aria-pressed={provider.id === providerId}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${provider.id === providerId ? "primary-glass" : "glass-btn text-foreground"}`}
            >
              {provider.name}
            </button>
          ))}
        </div>

        {url && valid && !failed && (
          <iframe
            key={attempt}
            src={url}
            title={`Watch ${movie.title}`}
            className="absolute inset-0 h-full w-full"
            sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="origin"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}

        {(!url || !valid || failed) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <Play className="h-10 w-10 text-primary" />
            <h2 className="mt-3 text-xl font-semibold">Player unavailable</h2>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              {failed ? "This server is taking too long or is blocking playback. Try again or choose another server." : "This server returned an invalid movie link. Choose another server."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button className={btn.primary} onClick={retry}>Retry player</button>
              {url && valid && <a href={url} target="_blank" rel="noreferrer" className={btn.ghost}><ExternalLink className="h-4 w-4" />Open server directly</a>}
            </div>
          </div>
        )}

        {url && valid && !loaded && !failed && (
          <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-black/40">
            <LoaderCircle className="h-9 w-9 animate-spin text-primary" aria-hidden="true" />
          </div>
        )}
        {url && valid && !failed && (
          <button
            onClick={() => document.getElementById("player")?.requestFullscreen?.().catch(() => {})}
            aria-label="Fullscreen"
            className={`${btn.icon} absolute right-3 top-3 z-10 opacity-80`}
          ><Maximize className="h-4 w-4" /></button>
        )}
      </section>
      <p className="mt-3 text-xs text-muted-foreground">Choose Server 1, Server 2 or Server 3 if a movie does not play. Availability depends on the selected server.</p>
    </main>
  );
}
