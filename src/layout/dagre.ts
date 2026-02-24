import Dagre from '@dagrejs/dagre';
import type { PersonNode, OrgEdge, LayoutDirection } from '../types/orgChart';

const NODE_WIDTH = 220;
const NODE_HEIGHT = 100;

export function getLayoutedElements(
  nodes: PersonNode[],
  edges: OrgEdge[],
  direction: LayoutDirection = 'TB',
): { nodes: PersonNode[]; edges: OrgEdge[] } {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));

  g.setGraph({ rankdir: direction, nodesep: 50, ranksep: 80 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  Dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
