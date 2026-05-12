import React from 'react';
import { useModelStore } from '../../store/useModelStore';
import { useTrainingStore } from '../../store/useTrainingStore';
import { useTraining } from '../../hooks/useTraining';
import { WeightsViewer } from './WeightsViewer';
import { ModelExplainModal } from './ModelExplainModal';

export const ConfigPanel: React.FC = () => {
  const { 
    hiddenLayers, neurons, activations, optimizer, learningRate, epochs, batchSize,
    setHiddenLayers, setNeurons, setActivation, setOptimizer, setLearningRate, setEpochs, setBatchSize
  } = useModelStore();
  const { isTraining, currentEpoch, resetTraining } = useTrainingStore();
  const { startTraining } = useTraining();

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        ⚙️ 模型配置与训练
      </h2>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex flex-col gap-1">
          <label className="font-medium text-slate-700">隐藏层数</label>
          <select 
            value={hiddenLayers} 
            onChange={e => setHiddenLayers(Number(e.target.value))}
            disabled={isTraining}
            className="p-1.5 border rounded"
          >
            {[1, 2, 3].map(n => <option key={n} value={n}>{n} 层</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-medium text-slate-700">优化器</label>
          <select 
            value={optimizer} 
            onChange={e => setOptimizer(e.target.value)}
            disabled={isTraining}
            className="p-1.5 border rounded"
          >
            <option value="adam">Adam</option>
            <option value="sgd">SGD</option>
            <option value="rmsprop">RMSprop</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 col-span-2">
          <label className="font-medium text-slate-700">学习率 (LR): {learningRate}</label>
          <input 
            type="range" min="-4" max="0" step="0.5" 
            value={Math.log10(learningRate)} 
            onChange={e => setLearningRate(Math.pow(10, Number(e.target.value)))}
            disabled={isTraining}
          />
        </div>
        
        <div className="flex flex-col gap-1">
          <label className="font-medium text-slate-700">训练轮数: {epochs}</label>
          <input 
            type="range" min="10" max="500" step="10" 
            value={epochs} 
            onChange={e => setEpochs(Number(e.target.value))}
            disabled={isTraining}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-medium text-slate-700">批大小</label>
          <select 
            value={batchSize} 
            onChange={e => setBatchSize(Number(e.target.value))}
            disabled={isTraining}
            className="p-1.5 border rounded"
          >
            {[8, 16, 32, 64].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className="pt-2 flex flex-col gap-2">
        <label className="font-medium text-sm text-slate-700">每层网络配置</label>
        {Array.from({ length: hiddenLayers }).map((_, i) => (
          <div key={i} className="flex gap-2 items-center text-xs p-2 bg-slate-50 rounded border border-slate-100">
            <span className="font-semibold text-slate-500 w-12">层 {i + 1}</span>
            <input 
              type="number" min="2" max="32" 
              value={neurons[i] || 8} 
              onChange={e => setNeurons(i, Number(e.target.value))}
              disabled={isTraining}
              className="w-16 p-1 border rounded"
            />
            <span>节点</span>
            <select 
              value={activations[i] || 'relu'} 
              onChange={e => setActivation(i, e.target.value)}
              disabled={isTraining}
              className="p-1 border rounded flex-1 ml-2"
            >
              <option value="relu">ReLU</option>
              <option value="sigmoid">Sigmoid</option>
              <option value="tanh">Tanh</option>
            </select>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-2">
        <button 
          onClick={startTraining}
          disabled={isTraining}
          className="flex-1 py-2 px-4 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isTraining ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              训练中...
            </>
          ) : '🚀 开始训练'}
        </button>
        <button 
          onClick={resetTraining}
          disabled={isTraining}
          className="py-2 px-4 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 font-semibold rounded-lg transition-colors"
        >
          重置
        </button>
        <WeightsViewer />
      </div>
      
      {isTraining && (
        <div className="mt-2 text-xs text-center text-slate-500">
          进度: {currentEpoch} / {epochs} 轮 
          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
            <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(currentEpoch / epochs) * 100}%` }}></div>
          </div>
        </div>
      )}

      {/* Model Explanation Modal for Students */}
      <ModelExplainModal />
    </div>
  );
};
