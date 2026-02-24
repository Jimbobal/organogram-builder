import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import {
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type { PersonNode, OrgEdge, PersonData, LayoutDirection } from '../types/orgChart';
import { getLayoutedElements } from '../layout/dagre';

const SEED_NODES: PersonNode[] = [
  { id: '1', type: 'person', position: { x: 0, y: 0 }, data: { name: 'Sarah Chen', role: 'CEO', department: 'Executive' } },
  { id: '2', type: 'person', position: { x: 0, y: 0 }, data: { name: 'James Rivera', role: 'CTO', department: 'Technology' } },
  { id: '3', type: 'person', position: { x: 0, y: 0 }, data: { name: 'Emily Park', role: 'CFO', department: 'Finance' } },
  { id: '4', type: 'person', position: { x: 0, y: 0 }, data: { name: 'Marcus Johnson', role: 'VP Engineering', department: 'Technology' } },
  { id: '5', type: 'person', position: { x: 0, y: 0 }, data: { name: 'Lisa Wang', role: 'VP Product', department: 'Product' } },
  { id: '6', type: 'person', position: { x: 0, y: 0 }, data: { name: 'David Kim', role: 'Lead Developer', department: 'Technology' } },
];

const SEED_EDGES: OrgEdge[] = [
  { id: 'e1-2', source: '1', target: '2', type: 'smoothstep' },
  { id: 'e1-3', source: '1', target: '3', type: 'smoothstep' },
  { id: 'e2-4', source: '2', target: '4', type: 'smoothstep' },
  { id: 'e2-5', source: '2', target: '5', type: 'smoothstep' },
  { id: 'e4-6', source: '4', target: '6', type: 'smoothstep' },
];

function createSeedData(direction: LayoutDirection) {
  return getLayoutedElements(SEED_NODES, SEED_EDGES, direction);
}

function wouldCreateCycle(edges: OrgEdge[], source: string, target: string): boolean {
  // BFS from target following edges forward — if we can reach source, it's a cycle
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    const children = adjacency.get(edge.source) ?? [];
    children.push(edge.target);
    adjacency.set(edge.source, children);
  }

  const visited = new Set<string>();
  const queue = [target];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === source) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const child of adjacency.get(current) ?? []) {
      queue.push(child);
    }
  }
  return false;
}

type OrgState = {
  nodes: PersonNode[];
  edges: OrgEdge[];
  direction: LayoutDirection;
  editingNode: PersonNode | null;
  showForm: boolean;
  deletingNodeId: string | null;

  onNodesChange: (changes: NodeChange<PersonNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<OrgEdge>[]) => void;
  onConnect: (connection: Connection) => boolean;
  autoLayout: () => void;
  toggleDirection: () => void;

  addPerson: (data: PersonData, managerId?: string) => void;
  updatePerson: (id: string, data: PersonData) => void;
  deletePerson: (id: string) => void;

  openAddForm: () => void;
  openEditForm: (node: PersonNode) => void;
  closeForm: () => void;
  requestDelete: (id: string) => void;
  cancelDelete: () => void;
  confirmDelete: () => void;
};

export const useOrgStore = create<OrgState>()(
  persist(
    (set, get) => {
      const seed = createSeedData('TB');

      return {
        nodes: seed.nodes,
        edges: seed.edges,
        direction: 'TB' as LayoutDirection,
        editingNode: null,
        showForm: false,
        deletingNodeId: null,

        onNodesChange: (changes) => {
          set({ nodes: applyNodeChanges(changes, get().nodes) });
        },

        onEdgesChange: (changes) => {
          set({ edges: applyEdgeChanges(changes, get().edges) });
        },

        onConnect: (connection) => {
          const { edges } = get();

          // Prevent self-connections
          if (connection.source === connection.target) return false;

          // Prevent duplicate edges
          const exists = edges.some(
            (e) => e.source === connection.source && e.target === connection.target,
          );
          if (exists) return false;

          // Prevent cycles
          if (wouldCreateCycle(edges, connection.source, connection.target)) return false;

          // Prevent multiple managers (target already has a parent)
          const hasManager = edges.some((e) => e.target === connection.target);
          if (hasManager) return false;

          const newEdge: OrgEdge = {
            id: `e${connection.source}-${connection.target}`,
            source: connection.source,
            target: connection.target,
            type: 'smoothstep',
          };
          set({ edges: [...edges, newEdge] });
          return true;
        },

        autoLayout: () => {
          const { nodes, edges, direction } = get();
          const { nodes: layoutedNodes } = getLayoutedElements(nodes, edges, direction);
          set({ nodes: layoutedNodes });
        },

        toggleDirection: () => {
          const newDir = get().direction === 'TB' ? 'LR' : 'TB';
          const { nodes, edges } = get();
          const { nodes: layoutedNodes } = getLayoutedElements(nodes, edges, newDir);
          set({ direction: newDir, nodes: layoutedNodes });
        },

        addPerson: (data, managerId) => {
          const id = nanoid(8);
          const newNode: PersonNode = {
            id,
            type: 'person',
            position: { x: 0, y: 0 },
            data,
          };
          const newEdges = [...get().edges];
          if (managerId) {
            newEdges.push({
              id: `e${managerId}-${id}`,
              source: managerId,
              target: id,
              type: 'smoothstep',
            });
          }
          const { nodes: layouted } = getLayoutedElements(
            [...get().nodes, newNode],
            newEdges,
            get().direction,
          );
          set({ nodes: layouted, edges: newEdges, showForm: false, editingNode: null });
        },

        updatePerson: (id, data) => {
          set({
            nodes: get().nodes.map((n) => (n.id === id ? { ...n, data } : n)),
            showForm: false,
            editingNode: null,
          });
        },

        deletePerson: (id) => {
          set({
            nodes: get().nodes.filter((n) => n.id !== id),
            edges: get().edges.filter((e) => e.source !== id && e.target !== id),
            deletingNodeId: null,
          });
        },

        openAddForm: () => set({ showForm: true, editingNode: null }),
        openEditForm: (node) => set({ showForm: true, editingNode: node }),
        closeForm: () => set({ showForm: false, editingNode: null }),
        requestDelete: (id) => set({ deletingNodeId: id }),
        cancelDelete: () => set({ deletingNodeId: null }),
        confirmDelete: () => {
          const id = get().deletingNodeId;
          if (id) get().deletePerson(id);
        },
      };
    },
    {
      name: 'organogram-storage',
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        direction: state.direction,
      }),
    },
  ),
);
