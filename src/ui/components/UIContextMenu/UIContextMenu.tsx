import { useId, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

import type { Option } from '@/@types';
import { cn } from '../../cn';
import { UIMenu } from '../UIMenu';
import { LONG_PRESS_MS } from '@/utils';

export type UIContextMenuProps = {
  options: Option[];
  onSelect: (value: string) => void;
  /** Which edge of the content the menu lines up with. */
  align?: 'start' | 'end';
  children: ReactNode;
  className?: string;
  /** Content above the options; `close` hides the menu after a pick there. */
  header?: (close: () => void) => ReactNode;
};

/**
 * Right-clicking the content, or a long press on a touch screen, opens a menu of actions under it.
 * Without options there is no menu. The menu is a native popover, like the one in `UISelect`.
 * While it is open, the content carries `data-menu-open`.
 */
export const UIContextMenu = ({
  options,
  onSelect,
  align = 'start',
  children,
  className,
  header,
}: UIContextMenuProps) => {
  const id = useId();
  const menuId = `context-menu-${id}`;
  const anchor = `--context-${id.replace(/[^\w-]/g, '')}`;
  const hasOptions = options.length > 0;
  const pressTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isPressed = useRef(false);
  // Chrome does not always restyle `:has(+ :popover-open)` when the menu closes, so the open state
  // marks the content as `data-menu-open` instead
  const [isOpen, setIsOpen] = useState(false);

  const open = () => document.getElementById(menuId)?.togglePopover(true);

  function openMenu(event: MouseEvent) {
    const { nativeEvent } = event;
    // A touch or pen opens the menu with its own long press below, not the browser's menu.
    // The Menu key and Shift+F10 come with an empty pointerType in Chrome, so they still open it.
    if (
      nativeEvent instanceof PointerEvent &&
      (nativeEvent.pointerType === 'touch' || nativeEvent.pointerType === 'pen')
    ) {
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

  const close = () => document.getElementById(menuId)?.hidePopover();

  function selectOption(value: string) {
    close();
    onSelect(value);
  }

  return (
    <>
      <div
        className={cn(
          'flex',
          hasOptions && 'pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]',
          className,
        )}
        style={{ anchorName: anchor }}
        data-menu-open={isOpen || undefined}
        {...(hasOptions && {
          onContextMenu: openMenu,
          onPointerDown: startPress,
          onPointerUp: endPress,
          onPointerCancel: cancelPress,
          onClickCapture: skipClickAfterPress,
        })}
      >
        {children}
      </div>
      {hasOptions ? (
        <UIMenu
          id={menuId}
          popover="auto"
          options={options}
          header={header?.(close)}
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
          onToggle={(event) => setIsOpen(event.newState === 'open')}
        />
      ) : null}
    </>
  );
};
