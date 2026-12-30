import { Html } from '@react-three/drei';
import { CATEGORY_CONFIG } from '../data/campusMeta';
import type { Building } from '../types/campus';

interface BuildingLabelsProps {
  buildings: Building[];
  selectedId: string | null;
  hoveredId: string | null;
  visible: boolean;
  onSelect: (building: Building) => void;
}

/**
 * Clean floating HTML pin labels above campus buildings.
 * Compact & subtle so the 3D architecture always remains the hero.
 */
export function BuildingLabels({
  buildings,
  selectedId,
  hoveredId,
  visible,
  onSelect,
}: BuildingLabelsProps) {
  if (!visible) return null;

  return (
    <group name="building-labels">
      {buildings.map((b) => {
        const isSelected = b.id === selectedId;
        const isHovered = b.id === hoveredId;
        const cat = CATEGORY_CONFIG[b.category];
        const yPos = b.modelDimensions.height + (isSelected ? 4.4 : 2.3);

        return (
          <Html
            key={`lbl-${b.id}`}
            position={[b.position.x, yPos, b.position.z]}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'auto' }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(b);
              }}
              aria-label={`Select ${b.name}`}
              className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-md backdrop-blur-md transition-all duration-150 ${
                isSelected
                  ? 'scale-110 border-cyan-300 bg-cyan-500/90 text-navy-950 shadow-glow'
                  : isHovered
                    ? 'scale-105 border-cyan-400/70 bg-navy-900/90 text-white'
                    : 'border-white/15 bg-navy-950/75 text-slate-100 hover:border-cyan-400/60 hover:bg-navy-900/90'
              }`}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: isSelected ? '#050b18' : cat.color }}
              />
              <span>{b.shortName}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
