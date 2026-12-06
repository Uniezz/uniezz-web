'use client';

import { cn } from '@/ui/cn';
import type { UITableColumn } from './types';
import { alignText } from './utils';

export function SkeletonRows<T>({
  count,
  columns,
  selectable,
  rowHeight,
}: {
  count: number;
  columns: UITableColumn<T>[];
  selectable: boolean;
  rowHeight: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, r) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
        <tr key={r} style={{ height: rowHeight }} className="border-b border-border/60">
          {selectable ? <td /> : null}
          {columns.map((column) => (
            <td key={column.key} className={cn('px-4', alignText(column.align))}>
              <div
                className={cn(
                  'h-3 animate-pulse rounded-full bg-white-5',
                  column.align === 'right' ? 'ml-auto w-10' : 'w-2/3',
                )}
              />
            </td>
          ))}
          <td aria-hidden />
        </tr>
      ))}
    </>
  );
}
