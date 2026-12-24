import { describe, expect, it } from "vitest";
import { activeProvider, providers } from "@/lib/providers";

describe("BingeAPI default provider and provider ordering", () => {
  it("uses BingeAPI as Server 1 for movies", () => {
    expect(activeProvider?.id).toBe("bingeapi");
    expect(activeProvider?.name).toBe("Server 1");
    expect(activeProvider?.buildEmbedUrl(27205, 0, 1, "movie")).toBe("https://bingeapi.st/embed/movie/27205?color=000000");
  });

  it("maps TV episodes to BingeAPI", () => {
    expect(activeProvider?.buildEmbedUrl(1396, 1, 1)).toBe("https://bingeapi.st/embed/tv/1396/1/1?color=000000");
  });

  it("keeps VidRift last and labels it Server Down", () => {
    expect(providers.at(-1)?.id).toBe("vidrift");
    expect(providers.at(-1)?.name).toBe("Server Down");
  });
});
