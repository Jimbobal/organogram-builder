import { useOrgStore } from '../store/useOrgStore';

export default function ConfirmDialog() {
  const deletingNodeId = useOrgStore((s) => s.deletingNodeId);
  const nodes = useOrgStore((s) => s.nodes);
  const edges = useOrgStore((s) => s.edges);
  const cancelDelete = useOrgStore((s) => s.cancelDelete);
  const confirmDelete = useOrgStore((s) => s.confirmDelete);

  if (!deletingNodeId) return null;

  const node = nodes.find((n) => n.id === deletingNodeId);
  if (!node) return null;

  const reportCount = edges.filter((e) => e.source === deletingNodeId).length;

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center z-50"
      onClick={cancelDelete}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] bg-[#DA4F27]" />
        <div className="p-6">
          <h2 className="text-lg font-semibold text-[#3C3C3C] mb-2">Delete person?</h2>
          <p className="text-sm text-[#3C3C3C]/60 mb-1">
            Remove <strong className="text-[#3C3C3C]">{node.data.name}</strong> ({node.data.role}) from the chart?
          </p>
          {reportCount > 0 && (
            <p className="text-sm text-[#DA4F27] mt-2 mb-4">
              {reportCount} direct report{reportCount > 1 ? 's' : ''} will become top-level.
            </p>
          )}
          {reportCount === 0 && <div className="mb-4" />}

          <div className="flex justify-end gap-2">
            <button
              onClick={cancelDelete}
              className="px-4 py-2 text-sm font-medium text-[#3C3C3C]/70 bg-[#F5F5F5] rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-[#DA4F27] rounded-lg hover:bg-[#c04420] transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
