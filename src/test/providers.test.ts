import { describe, expect, it } from "vitest";
import { activeProvider, isSafeEmbedUrl, providers } from "@/lib/providers";

describe("Server 1 BingeAPI URLs", () => {
  it("builds the documented movie embed URL", () => {
    expect(activeProvider?.buildEmbedUrl(27205, 0, 0, "movie")).toBe(
      "https://bingeapi.st/embed/movie/27205"
    );
  });

  it("builds the documented TV episode embed URL", () => {
    expect(activeProvider?.buildEmbedUrl(1396, 1, 1, "tv")).toBe(
      "https://bingeapi.st/embed/tv/1396/1/1"
    );
  });

  it("rejects invalid TMDB IDs and episode numbers", () => {
    expect(activeProvider?.buildEmbedUrl(0, 1, 1, "tv")).toBeNull();
    expect(activeProvider?.buildEmbedUrl(1396, -1, 1, "tv")).toBeNull();
    expect(activeProvider?.buildEmbedUrl(1396, 1, 0, "tv")).toBeNull();
  });

  it("allows BingeAPI HTTPS embeds and rejects untrusted origins", () => {
    expect(isSafeEmbedUrl("https://bingeapi.st/embed/movie/27205")).toBe(true);
    expect(isSafeEmbedUrl("http://bingeapi.st/embed/movie/27205")).toBe(false);
    expect(isSafeEmbedUrl("https://bingeapi.st.evil.example/embed/movie/27205")).toBe(false);
    expect(isSafeEmbedUrl("javascript:alert(1)")).toBe(false);
  });

  it("keeps the existing other server entries", () => {
    expect(providers.map((provider) => provider.name)).toEqual([
      "Server 1",
      "Server 2",
      "Server 3",
    ]);
  });
});
