import type { ChatMessage } from '@/@types';
import { cn } from '@/ui/cn';

export type ChatLinkPreviewProps = {
  preview: NonNullable<ChatMessage['linkPreview']>;
  className?: string;
};

/** The server's preview of the first link in a message: its image, site, title and description. */
export function ChatLinkPreview({ preview, className }: ChatLinkPreviewProps) {
  const { url, imageUrl, siteName, title, description } = preview;
  // the link comes from a message, so only a web page opens
  if (!url.startsWith('https://') || !URL.canParse(url)) return null;
  const host = new URL(url).hostname.replace(/^www\./, '');
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      data-ph-capture-attribute-label="Open link preview"
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border-l-2 border-sky bg-ink-40 whitespace-normal focus-visible:outline-2 focus-visible:outline-blue',
        className,
      )}
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          className="aspect-[1.91] w-full object-cover"
          // shortcut: an expired or broken image is hidden, not fetched again
          onError={(event) => (event.currentTarget.hidden = true)}
        />
      )}
      <span className="flex flex-col gap-0.5 px-2.5 py-2">
        <span className="truncate text-micro font-semibold text-sky">{siteName ?? host}</span>
        {title && (
          <span className="line-clamp-2 text-detail font-semibold text-white">{title}</span>
        )}
        {description && (
          <span className="line-clamp-2 text-micro text-white-60">{description}</span>
        )}
      </span>
    </a>
  );
}
