import Image from "next/image";

/**
 * High-craft static editorial typography illustration for the right side of the
 * LingoJam Hero section: floating white "Aa" card, maroon calligraphy feather
 * quill, flowing curved ribbon line, floating icon tiles, and soft pink accents.
 */
export function HomeHeroIllustration() {
  return (
    <div
      data-testid="home-hero-illustration"
      className="hero-area-illustration relative mx-auto flex w-full max-w-[260px] items-start justify-center self-start select-none sm:max-w-[540px] md:-mt-3 md:max-w-[430px] lg:-mt-6 lg:max-w-[640px]"
    >
      <div className="hero-illustration-stage w-full">
        <Image
          src="/images/hero-creative-art.jpg"
          alt="Floating white Aa typography card with maroon calligraphy feather quill, curved ribbon line, and creative text icons"
          width={950}
          height={730}
          preload={true}
          fetchPriority="high"
          sizes="(max-width: 640px) 260px, (max-width: 1024px) 430px, 640px"
          className="hero-illustration-img mx-auto h-auto max-h-[200px] w-auto max-w-full object-contain sm:max-h-none sm:w-full"
        />
      </div>
    </div>
  );
}
