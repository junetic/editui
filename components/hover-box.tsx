import type { CSSProperties } from 'react';
import { boundsStyle } from '../lib/geometry';
import type { Bounds } from '../lib/types';

interface OutlineProps {
  bounds: Bounds;
  pulsed?: boolean;
  selected?: boolean;
  dashed?: boolean;
}

export function Outline({ bounds, pulsed = false, selected = false, dashed = false }: OutlineProps) {
  const className = ['outline', pulsed ? 'pulse' : '', selected ? 'selected' : '', dashed ? 'dashed' : ''].filter(Boolean).join(' ');
  return <div className={className} style={boundsStyle(bounds)} />;
}

interface HoverBoxProps {
  bounds: Bounds;
  label: string;
  /** Another element is already selected, so this one needs to look different from it. */
  dashed: boolean;
}

export function HoverBox({ bounds, label, dashed }: HoverBoxProps) {
  const top = bounds.y > 26 ? bounds.y - 22 : bounds.y + 4;
  const style: CSSProperties = { left: bounds.x, top };
  return (
    <>
      <Outline bounds={bounds} dashed={dashed} />
      <div className="tag" style={style}>
        {label}
      </div>
    </>
  );
}
