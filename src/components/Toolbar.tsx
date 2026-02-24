import { useOrgStore } from '../store/useOrgStore';
import { exportToGleedsPptx } from '../export/gleeds-pptx';
import gleedsLogo from '../assets/gleeds-logo.svg';

export default function Toolbar() {
  const direction = useOrgStore((s) => s.direction);
  const nodes = useOrgStore((s) => s.nodes);
  const edges = useOrgStore((s) => s.edges);
  const openAddForm = useOrgStore((s) => s.openAddForm);
  const autoLayout = useOrgStore((s) => s.autoLayout);
  const toggleDirection = useOrgStore((s) => s.toggleDirection);

  const handleExport = () => {
    exportToGleedsPptx(nodes, edges, direction, 'Organogram');
  };

  return (
    <div className="absolute top-0 left-0 right-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-200/60">
      {/* Gleeds yellow accent line */}
      <div className="h-[3px] bg-[#F7C400]" />

      <div className="flex items-center justify-between px-5 py-2.5">
        {/* Left: logo + title */}
        <div className="flex items-center gap-3">
          <img src={gleedsLogo} alt="Gleeds" className="h-5" />
          <div className="w-px h-5 bg-gray-200" />
          <span className="text-sm font-medium text-[#3C3C3C] tracking-tight">
            Organogram Builder
          </span>
        </div>

        {/* Centre: actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={openAddForm}
            className="px-3.5 py-1.5 text-sm font-medium text-white bg-[#3C3C3C] rounded-md hover:bg-[#2a2a2a] transition-all active:scale-[0.97]"
          >
            + Add Person
          </button>

          <div className="w-px h-5 bg-gray-200 mx-1" />

          <button
            onClick={autoLayout}
            className="px-3 py-1.5 text-sm font-medium text-[#3C3C3C] bg-white rounded-md hover:bg-gray-50 border border-gray-200 transition-all active:scale-[0.97]"
          >
            Auto-layout
          </button>
          <button
            onClick={toggleDirection}
            className="px-3 py-1.5 text-sm font-medium text-[#3C3C3C] bg-white rounded-md hover:bg-gray-50 border border-gray-200 transition-all active:scale-[0.97]"
            title={direction === 'TB' ? 'Switch to left-to-right' : 'Switch to top-to-bottom'}
          >
            {direction === 'TB' ? '\u2195 Vertical' : '\u2194 Horizontal'}
          </button>
        </div>

        {/* Right: export */}
        <button
          onClick={handleExport}
          className="px-3.5 py-1.5 text-sm font-medium text-white bg-[#F7C400] hover:bg-[#e0b200] text-[#3C3C3C] rounded-md transition-all active:scale-[0.97]"
          title="Export as Gleeds PowerPoint"
        >
          Export PPTX
        </button>
      </div>
    </div>
  );
}
