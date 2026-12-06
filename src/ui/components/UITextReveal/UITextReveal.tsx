import { type CSSProperties, useEffect, useRef, useState } from 'react';

export type UITextRevealProps = {
  text: string;
  /** Seconds between two words. */
  stagger?: number;
  /** Seconds before the first word. */
  delay?: number;
};

/**
 * Words slide up out of a blur one after another, the first time they scroll into view.
 * The motion is CSS (`.ui-text-reveal` in globals.css), so an ancestor can replay it by switching `animation` off and on.
 */
export function UITextReveal({ text, stagger = 0.08, delay = 0 }: UITextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setIsVisible(true);
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // a word keeps its trailing space, so the line wraps as the plain text would
  const words = text.match(/\S+\s*/g) ?? [];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} className="ui-text-reveal" data-visible={isVisible || undefined} aria-hidden>
        {words.map((word, index) => (
          <span
            key={index}
            style={{ '--reveal-delay': `${delay + index * stagger}s` } as CSSProperties}
          >
            {word}
          </span>
        ))}
      </span>
    </>
  );
}
