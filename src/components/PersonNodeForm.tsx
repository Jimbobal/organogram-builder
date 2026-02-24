import { useState, useEffect } from 'react';
import { useOrgStore } from '../store/useOrgStore';

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-[#3C3C3C] bg-white focus:outline-none focus:ring-2 focus:ring-[#F7C400]/40 focus:border-[#F7C400] transition-all';

export default function PersonNodeForm() {
  const editingNode = useOrgStore((s) => s.editingNode);
  const nodes = useOrgStore((s) => s.nodes);
  const addPerson = useOrgStore((s) => s.addPerson);
  const updatePerson = useOrgStore((s) => s.updatePerson);
  const closeForm = useOrgStore((s) => s.closeForm);
  const edges = useOrgStore((s) => s.edges);

  const isEditing = editingNode !== null;

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [managerId, setManagerId] = useState('');

  useEffect(() => {
    if (editingNode) {
      setName(editingNode.data.name);
      setRole(editingNode.data.role);
      setDepartment(editingNode.data.department ?? '');
      const parentEdge = edges.find((e) => e.target === editingNode.id);
      setManagerId(parentEdge?.source ?? '');
    } else {
      setName('');
      setRole('');
      setDepartment('');
      setManagerId('');
    }
  }, [editingNode, edges]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;

    const data = {
      name: name.trim(),
      role: role.trim(),
      department: department.trim() || undefined,
    };

    if (isEditing) {
      updatePerson(editingNode.id, data);
    } else {
      addPerson(data, managerId || undefined);
    }
  };

  const possibleManagers = isEditing
    ? nodes.filter((n) => n.id !== editingNode.id)
    : nodes;

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center z-50"
      onClick={closeForm}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with yellow accent */}
        <div className="h-[3px] bg-[#F7C400]" />
        <div className="px-6 pt-5 pb-0">
          <h2 className="text-lg font-semibold text-[#3C3C3C]">
            {isEditing ? 'Edit person' : 'Add person'}
          </h2>
          <p className="text-xs text-[#3C3C3C]/40 mt-0.5">
            {isEditing ? 'Update their details below' : 'Fill in their details below'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3C3C3C]/60 mb-1.5">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="e.g. Sarah Chen"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3C3C3C]/60 mb-1.5">Role *</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
              placeholder="e.g. CEO"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3C3C3C]/60 mb-1.5">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className={inputClass}
              placeholder="e.g. Technology"
            />
          </div>

          {!isEditing && (
            <div>
              <label className="block text-xs font-medium text-[#3C3C3C]/60 mb-1.5">Reports to</label>
              <select
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
                className={inputClass}
              >
                <option value="">No manager (top-level)</option>
                {possibleManagers.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.data.name} — {n.data.role}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 text-sm font-medium text-[#3C3C3C]/70 bg-[#F5F5F5] rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || !role.trim()}
              className="px-5 py-2 text-sm font-medium text-[#3C3C3C] bg-[#F7C400] rounded-lg hover:bg-[#e0b200] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {isEditing ? 'Save' : 'Add person'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
