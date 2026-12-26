import { CharacterRosterSection } from "../components/CharacterRosterSection";
import { PixelSkyline } from "../components/PixelPrimitives";
import { SponsorsSection } from "../components/SponsorsSection";

interface GalleryPageProps {
  readonly onSelectForPlayground: (characterId: string) => void;
}

export function GalleryPage({ onSelectForPlayground }: GalleryPageProps) {
  return (
    <>
      <CharacterRosterSection onSelectForPlayground={onSelectForPlayground} />
      <PixelSkyline fill="#E0579C" />
      <SponsorsSection />
      <PixelSkyline fill="#E0579C" flip />
    </>
  );
}
