
import { DataPanel } from './components/DataGeneration/DataPanel';
import { ConfigPanel } from './components/ModelConfig/ConfigPanel';
import { TrainingPanel } from './components/Training/TrainingPanel';
import { NetworkCanvas } from './components/NetworkVis/NetworkCanvas';
import { InferencePanel } from './components/Inference/InferencePanel';

function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans p-4 lg:p-6 flex flex-col">
      {/* Header */}
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            🍎 熊布朗的 AI 实践课：水果分类神经网络演示系统
            <span className="ml-3 text-sm font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full align-middle">
              v2.0
            </span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">6类水果 · 10维特征 · 纯前端实时训练与推理可视化</p>
        </div>
        <a 
          href="https://github.com" 
          target="_blank" rel="noreferrer"
          className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors hidden sm:block"
        >
          GitHub →
        </a>
      </header>

      {/* Main Layout - 3 Columns on lg screens */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Controls (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <DataPanel />
          <ConfigPanel />
        </div>

        {/* Middle Column - Visualizations (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="h-[450px]">
            <NetworkCanvas />
          </div>
          <div className="flex-1 min-h-[400px]">
            <TrainingPanel />
          </div>
        </div>

        {/* Right Column - Inference (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <InferencePanel />
        </div>

      </main>
    </div>
  );
}

export default App;
