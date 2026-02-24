import { ReactFlowProvider } from '@xyflow/react';
import OrgChart from './components/OrgChart';

export default function App() {
  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen bg-[#fafafa]">
        <OrgChart />
      </div>
    </ReactFlowProvider>
  );
}
