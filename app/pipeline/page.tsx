import PipelineClient from '@/components/PipelineClient';

export const metadata = { title: 'TrueRoom - pipeline POC' };

export default function PipelinePage() {
  return (
    <main className="edge" style={{ paddingBlock: 32 }}>
      <p className="tiny-caps">Pipeline POC</p>
      <h1 style={{ fontSize: 40, marginTop: 8 }}>One room, one style, proof included.</h1>
      <PipelineClient />
    </main>
  );
}
