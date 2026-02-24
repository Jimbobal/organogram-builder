import type { Node, Edge } from '@xyflow/react';

export type PersonData = {
  name: string;
  role: string;
  department?: string;
};

export type PersonNode = Node<PersonData, 'person'>;

export type OrgEdge = Edge;

export type LayoutDirection = 'TB' | 'LR';
