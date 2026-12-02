import { useRef } from 'react';

interface HorizontalPaneResizeHandleProps {
  label: string;
  side: 'left' | 'right';
  onResize: (width: number, availableWidth: number) => void;
  onReset: () => void;
}

export function HorizontalPaneResizeHandle({ label, side, onResize, onReset }: HorizontalPaneResizeHandleProps) {
  const drag = useRef<{ pointerId: number; x: number; width: number } | null>(null);
  const direction = side === 'left' ? 1 : -1;

  const paneWidth = (handle: HTMLElement) => {
    const pane = side === 'left' ? handle.previousElementSibling : handle.nextElementSibling;
    return pane?.getBoundingClientRect().width ?? 0;
  };

  const availableWidth = (handle: HTMLElement) => (handle.parentElement?.clientWidth ?? 0) - handle.offsetWidth;

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      tabIndex={0}
      title={`${label}. Nhấp đúp hoặc nhấn Enter để đặt lại.`}
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current) return;
        event.preventDefault();
        const handle = event.currentTarget;
        drag.current = { pointerId: event.pointerId, x: event.clientX, width: paneWidth(handle) };
        handle.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || start.pointerId !== event.pointerId) return;
        onResize(start.width + direction * (event.clientX - start.x), availableWidth(event.currentTarget));
      }}
      onLostPointerCapture={(event) => {
        if (drag.current?.pointerId === event.pointerId) drag.current = null;
      }}
      onDoubleClick={onReset}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          onReset();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const delta = (event.key === 'ArrowLeft' ? -1 : 1) * (event.shiftKey ? 48 : 12);
          onResize(paneWidth(event.currentTarget) + direction * delta, availableWidth(event.currentTarget));
        }
      }}
      className="group flex h-full w-1.5 shrink-0 touch-none select-none cursor-col-resize items-center justify-center bg-[#E6ECF1] hover:bg-[#D45B27]/35 focus-visible:bg-[#D45B27]/35 focus-visible:outline-none active:bg-[#D45B27]"
    >
      <span className="h-8 w-0.5 rounded-full bg-slate-300 group-hover:bg-[#D45B27] group-focus-visible:bg-[#D45B27]" />
    </div>
  );
}
