/**
 * The app's highlight of the message a quote or search jumped to: a violet tint and matching border
 * light up once; bubble content sits in `relative z-[1]` so text stays readable. `onEnd` marks this
 * jump as flashed.
 */
export const ChatMessageFlash = ({
  jump,
  onEnd,
}: {
  jump: string;
  onEnd?: (jump: string) => void;
}) => (
  <span
    key={jump}
    aria-hidden="true"
    onAnimationEnd={() => onEnd?.(jump)}
    className="pointer-events-none absolute -inset-px z-0 rounded-[inherit] border-2 border-violet-dark bg-violet-dark opacity-0 motion-safe:animate-message-flash"
  />
);
