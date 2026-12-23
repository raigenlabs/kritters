/**
 * Loads and caches sprite sheet HTMLImageElements by URL.
 * Deduplicates concurrent requests for the same URL.
 */
export class SpriteLoader {
  private readonly loaded = new Map<string, HTMLImageElement>();
  private readonly pending = new Map<string, Promise<HTMLImageElement>>();

  load(url: string): Promise<HTMLImageElement> {
    const cached = this.loaded.get(url);
    if (cached) {
      return Promise.resolve(cached);
    }

    const inflight = this.pending.get(url);
    if (inflight) {
      return inflight;
    }

    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      if (typeof Image === "undefined") {
        reject(new Error("SpriteLoader requires a browser environment with Image support."));
        return;
      }

      const img = new Image();
      if (!url.startsWith("data:")) {
        img.crossOrigin = "anonymous";
      }

      img.onload = () => {
        this.pending.delete(url);
        if (img.naturalWidth === 0 || img.naturalHeight === 0) {
          reject(new Error(`Loaded sprite sheet "${url}" has invalid zero dimensions.`));
          return;
        }
        this.loaded.set(url, img);
        resolve(img);
      };

      img.onerror = () => {
        this.pending.delete(url);
        reject(new Error(`Failed to load sprite sheet from "${url}".`));
      };

      img.src = url;
    });

    this.pending.set(url, promise);
    return promise;
  }

  getCached(url: string): HTMLImageElement | undefined {
    return this.loaded.get(url);
  }

  clear(): void {
    this.loaded.clear();
    this.pending.clear();
  }
}

export const defaultSpriteLoader = new SpriteLoader();
