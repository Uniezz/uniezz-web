export type LandingAppScreenProps = {
  /** The first screen stands in front, the next one fans out behind it. */
  screens: readonly string[];
  alt: string;
};

export function LandingAppScreen({ screens, alt }: LandingAppScreenProps) {
  return (
    <div className="landing-feature-art landing-app-screen">
      {screens.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={index === 0 ? alt : ''}
          width={660}
          height={1434}
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  );
}
