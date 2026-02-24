import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { PersonNode as PersonNodeType } from '../types/orgChart';
import { useOrgStore } from '../store/useOrgStore';

// Gleeds brand-aligned department colours
const DEPARTMENT_COLORS: Record<string, { accent: string; bg: string; text: string }> = {
  Executive: { accent: 'bg-[#F7C400]', bg: 'bg-[#F7C400]/10', text: 'text-[#9A7A00]' },
  Technology: { accent: 'bg-[#001366]', bg: 'bg-[#001366]/10', text: 'text-[#001366]' },
  Finance: { accent: 'bg-[#3D792C]', bg: 'bg-[#3D792C]/10', text: 'text-[#3D792C]' },
  Product: { accent: 'bg-[#DA4F27]', bg: 'bg-[#DA4F27]/10', text: 'text-[#DA4F27]' },
  Marketing: { accent: 'bg-[#DA4F27]', bg: 'bg-[#DA4F27]/10', text: 'text-[#DA4F27]' },
  Operations: { accent: 'bg-[#3D792C]', bg: 'bg-[#3D792C]/10', text: 'text-[#3D792C]' },
  HR: { accent: 'bg-[#001366]', bg: 'bg-[#001366]/10', text: 'text-[#001366]' },
  Sales: { accent: 'bg-[#DA4F27]', bg: 'bg-[#DA4F27]/10', text: 'text-[#DA4F27]' },
};

const DEFAULT_COLORS = { accent: 'bg-[#3C3C3C]', bg: 'bg-[#3C3C3C]/10', text: 'text-[#3C3C3C]' };

function getDeptColors(dept?: string) {
  if (!dept) return DEFAULT_COLORS;
  return DEPARTMENT_COLORS[dept] ?? DEFAULT_COLORS;
}

export default function PersonNode({ data, id }: NodeProps<PersonNodeType>) {
  const direction = useOrgStore((s) => s.direction);
  const openEditForm = useOrgStore((s) => s.openEditForm);
  const requestDelete = useOrgStore((s) => s.requestDelete);
  const nodes = useOrgStore((s) => s.nodes);

  const node = nodes.find((n) => n.id === id);
  const isVertical = direction === 'TB';
  const colors = getDeptColors(data.department);

  return (
    <>
      <Handle
        type="target"
        position={isVertical ? Position.Top : Position.Left}
        className="!w-2.5 !h-2.5 !bg-white !border-2 !border-[#3C3C3C]/30 !rounded-full"
      />

      <div className="w-[220px] bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-all duration-200 cursor-pointer group relative overflow-hidden">
        {/* Left accent stripe */}
        <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${colors.accent} rounded-l-xl`} />

        <div className="pl-4 pr-3 py-3">
          <div className="font-semibold text-[#3C3C3C] text-[13px] leading-tight truncate">
            {data.name}
          </div>
          <div className="text-[#3C3C3C]/50 text-[11px] mt-0.5 truncate">{data.role}</div>
          {data.department && (
            <div className="mt-1.5">
              <span className={`text-[10px] font-medium ${colors.text} ${colors.bg} rounded-full px-2 py-0.5 inline-block`}>
                {data.department}
              </span>
            </div>
          )}
        </div>

        {/* Hover action buttons */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-150 flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (node) openEditForm(node);
            }}
            className="w-6 h-6 rounded-md bg-white hover:bg-gray-50 text-[#3C3C3C]/40 hover:text-[#3C3C3C] text-xs flex items-center justify-center shadow-sm border border-gray-100 transition-colors"
            title="Edit"
          >
            &#9998;
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              requestDelete(id);
            }}
            className="w-6 h-6 rounded-md bg-white hover:bg-red-50 text-[#3C3C3C]/40 hover:text-[#DA4F27] text-xs flex items-center justify-center shadow-sm border border-gray-100 transition-colors"
            title="Delete"
          >
            &times;
          </button>
        </div>
      </div>

      <Handle
        type="source"
        position={isVertical ? Position.Bottom : Position.Right}
        className="!w-2.5 !h-2.5 !bg-white !border-2 !border-[#3C3C3C]/30 !rounded-full"
      />
    </>
  );
}
