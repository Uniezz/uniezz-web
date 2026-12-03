/**
 * The app's highlight of the message a quote or search jumped to: a violet layer under the bubble's
 * content lights up once, and `onEnd` tells the thread this jump has had its flash. Its bubble is
 * `relative isolate`.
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
    className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-violet-dark opacity-0 motion-safe:animate-message-flash"
  />
);
