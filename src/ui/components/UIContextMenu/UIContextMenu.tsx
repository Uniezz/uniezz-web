import { Ellipsis } from 'lucide-react';
import { useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

import type { Option } from '@/@types';
import { cn } from '../../cn';
import { UIMenu } from '../UIMenu';

export type UIContextMenuProps = {
  options: Option[];
  onSelect: (value: string) => void;
  /** Which edge of the content the menu lines up with. */
  align?: 'start' | 'end';
  /** Adds a More button that opens the same menu on hover or keyboard focus; this is its accessible name. */
  moreLabel?: string;
  children: ReactNode;
  className?: string;
};

const LONG_PRESS_MS = 500;

/**
 * Right-clicking the content, or a long press on a touch screen, opens a menu of actions under it.
 * Without options there is no menu. The menu is a native popover, like the one in `UISelect`.
 */
export const UIContextMenu = ({
  options,
  onSelect,
  align = 'start',
  moreLabel,
  children,
  className,
}: UIContextMenuProps) => {
  const id = useId();
  const menuId = `context-menu-${id}`;
  const anchor = `--context-${id.replace(/[^\w-]/g, '')}`;
  const hasOptions = options.length > 0;
  const pressTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isPressed = useRef(false);

  const open = () => document.getElementById(menuId)?.togglePopover(true);

  function openMenu(event: MouseEvent) {
    const { nativeEvent } = event;
    // A touch opens the menu with its own long press below, not the browser's menu.
    if (nativeEvent instanceof PointerEvent && nativeEvent.pointerType !== 'mouse') {
      event.preventDefault();
      return;
    }
    // With selected text, the browser menu stays, so the student can copy part of a message.
    if (window.getSelection()?.toString()) return;
    event.preventDefault();
    // On a Mac this event comes before the mouse button is released, and the release closes popovers.
    // A release outside the window never reaches here, so a later left click must not open the menu.
    if (event.buttons > 0)
      window.addEventListener('mouseup', (up) => up.button === 2 && open(), { once: true });
    else open();
  }

  function startPress(event: PointerEvent) {
    if (event.pointerType === 'mouse') return;
    isPressed.current = false;
    pressTimer.current = setTimeout(() => (isPressed.current = true), LONG_PRESS_MS);
  }

  function endPress() {
    clearTimeout(pressTimer.current);
    // Open after the lift, so the lift does not close the new popover again.
    if (isPressed.current) setTimeout(open);
  }

  function cancelPress() {
    clearTimeout(pressTimer.current);
    isPressed.current = false;
  }

  /** The click after a long press only opens the menu, so it does not open a photo too. */
  function skipClickAfterPress(event: MouseEvent) {
    if (!isPressed.current) return;
    isPressed.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function selectOption(value: string) {
    document.getElementById(menuId)?.hidePopover();
    onSelect(value);
  }

  return (
    <>
      <div
        className={cn(
          'group/context flex',
          moreLabel && 'relative',
          hasOptions && 'pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]',
          className,
        )}
        style={{ anchorName: anchor }}
        {...(hasOptions && {
          onContextMenu: openMenu,
          onPointerDown: startPress,
          onPointerUp: endPress,
          onPointerCancel: cancelPress,
          onClickCapture: skipClickAfterPress,
        })}
      >
        {children}
        {hasOptions && moreLabel ? (
          // touch screens open the menu with a long press instead
          <button
            type="button"
            popoverTarget={menuId}
            aria-label={moreLabel}
            aria-haspopup="menu"
            data-ph-capture-attribute-label="Open more options"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-secondary opacity-0 transition-opacity group-hover/context:opacity-100 group-has-[+:popover-open]/context:opacity-100 hover:text-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-blue pointer-coarse:hidden"
          >
            <Ellipsis size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {hasOptions ? (
        <UIMenu
          id={menuId}
          popover="auto"
          options={options}
          value=""
          size="compact"
          style={{
            position: 'fixed',
            positionAnchor: anchor,
            inset: 'auto',
            top: 'anchor(bottom)',
            ...(align === 'start' ? { left: 'anchor(left)' } : { right: 'anchor(right)' }),
            margin: '8px 0',
            positionTryFallbacks: 'flip-block, flip-inline, flip-block flip-inline',
          }}
          className="max-h-72 overflow-y-auto bg-surface not-open:hidden"
          onSelect={selectOption}
        />
      ) : null}
    </>
  );
};
