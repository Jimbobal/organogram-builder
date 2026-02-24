import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  type Connection,
} from '@xyflow/react';
import { useOrgStore } from '../store/useOrgStore';
import PersonNode from './PersonNode';
import Toolbar from './Toolbar';
import PersonNodeForm from './PersonNodeForm';
import ConfirmDialog from './ConfirmDialog';

const nodeTypes = { person: PersonNode };

export default function OrgChart() {
  const nodes = useOrgStore((s) => s.nodes);
  const edges = useOrgStore((s) => s.edges);
  const onNodesChange = useOrgStore((s) => s.onNodesChange);
  const onEdgesChange = useOrgStore((s) => s.onEdgesChange);
  const storeOnConnect = useOrgStore((s) => s.onConnect);
  const showForm = useOrgStore((s) => s.showForm);
  const deletingNodeId = useOrgStore((s) => s.deletingNodeId);

  const onConnect = useCallback(
    (connection: Connection) => {
      storeOnConnect(connection);
    },
    [storeOnConnect],
  );

  const defaultEdgeOptions = useMemo(
    () => ({
      type: 'smoothstep' as const,
      style: { stroke: '#3C3C3C', strokeWidth: 1.5, opacity: 0.25 },
    }),
    [],
  );

  return (
    <div className="w-full h-full relative">
      <Toolbar />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.1}
        maxZoom={2}
        deleteKeyCode={null}
        className="!bg-[#fafafa]"
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#e5e5e5" />
        <MiniMap
          nodeStrokeWidth={2}
          nodeColor="#F7C400"
          maskColor="rgba(250,250,250,0.8)"
          className="!bg-white/80 !backdrop-blur-sm !border-gray-200/60 !rounded-lg !shadow-sm"
        />
        <Controls
          className="!border-gray-200/60 !shadow-sm !rounded-lg !overflow-hidden"
          showInteractive={false}
        />
      </ReactFlow>

      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#F7C400]/10 flex items-center justify-center mx-auto mb-3">
              <span className="text-[#F7C400] text-xl">+</span>
            </div>
            <p className="text-[#3C3C3C]/60 text-base mb-1">No people in the chart yet</p>
            <p className="text-[#3C3C3C]/30 text-sm">Click "Add Person" to get started</p>
          </div>
        </div>
      )}

      {showForm && <PersonNodeForm />}
      {deletingNodeId && <ConfirmDialog />}
    </div>
  );
}
