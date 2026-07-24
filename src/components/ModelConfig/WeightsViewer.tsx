import React, { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import * as tf from '@tensorflow/tfjs';
import { useTrainingStore } from '../../store/useTrainingStore';
import type { LayerWeights } from '../../store/useTrainingStore';
import { FeatureNames, FeatureLabels } from '../../core/fruitConfig';

type ViewMode = 'trained' | 'initial' | 'delta';

export const WeightsViewer: React.FC = () => {
  const { model, isTrained, initialWeights } = useTrainingStore();
  const [isOpen, setIsOpen] = useState(false);
  const [weightsData, setWeightsData] = useState<LayerWeights[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('trained');

  useEffect(() => {
    if (isOpen && model && isTrained) {
      tf.tidy(() => {
        const data: LayerWeights[] = [];
        for (let i = 0; i < model.layers.length; i++) {
          const layer = model.layers[i];
          const w = layer.getWeights();
          if (w.length > 0) {
            const kernel = w[0].arraySync() as number[][];
            const bias = w[1]?.arraySync() as number[];
            data.push({ name: `隐藏层 ${i + 1} (${layer.name})`, kernel, bias });
          }
        }
        setWeightsData(data);
      });
    }
  }, [isOpen, model, isTrained]);

  if (!isTrained) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="py-2 px-4 bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold rounded-lg transition-colors border border-purple-200 flex items-center gap-2"
      >
        👀 查看模型权重
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-4">
                🔬 神经网络权重剖析
                
                <div className="flex bg-slate-200 p-1 rounded-lg text-sm">
                  <button 
                    onClick={() => setViewMode('initial')}
                    className={`px-3 py-1 rounded-md transition-colors ${viewMode === 'initial' ? 'bg-white shadow text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-800'}`}
                  >
                    初始权重
                  </button>
                  <button 
                    onClick={() => setViewMode('trained')}
                    className={`px-3 py-1 rounded-md transition-colors ${viewMode === 'trained' ? 'bg-white shadow text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-800'}`}
                  >
                    训练后权重
                  </button>
                  <button 
                    onClick={() => setViewMode('delta')}
                    className={`px-3 py-1 rounded-md transition-colors ${viewMode === 'delta' ? 'bg-white shadow text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-800'}`}
                  >
                    变化量 (ΔW)
                  </button>
                </div>
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">&times;</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-8 bg-slate-50">
              <p className="text-sm text-slate-600 bg-blue-50 p-3 rounded border border-blue-100">
                💡 <b>教学提示：</b> 
                {viewMode === 'initial' && ' 【初始权重】是由模型在训练开始前随机生成的（如 Xavier 均匀分布），表现为没有规律的噪点。'}
                {viewMode === 'trained' && ' 【训练后权重】是模型经过数百次迭代后学到的参数，深红代表正向激励，深蓝代表反向抑制，可以看到它形成了特定的特征提取模式。'}
                {viewMode === 'delta' && ' 【变化量 ΔW】= 训练后 - 初始值。它揭示了模型在训练过程中具体“推了哪些推子”，哪些特征的权重被显著调高或调低了。'}
              </p>

              {weightsData.map((layerData, idx) => {
                const trainedKernel = layerData.kernel;
                const trainedBias = layerData.bias;
                const initialKernel = initialWeights?.[idx]?.kernel;
                const initialBias = initialWeights?.[idx]?.bias;

                let displayKernel = trainedKernel;
                let displayBias = trainedBias;

                if (viewMode === 'initial' && initialKernel && initialBias) {
                  displayKernel = initialKernel;
                  displayBias = initialBias;
                } else if (viewMode === 'delta' && initialKernel && initialBias) {
                  displayKernel = trainedKernel.map((row, r) => row.map((val, c) => val - initialKernel[r][c]));
                  displayBias = trainedBias.map((val, c) => val - initialBias[c]);
                }

                const rows = displayKernel.length;
                const cols = displayKernel[0].length;
                
                // Convert 2D array to ECharts heatmap format
                const heatData = [];
                let maxAbs = 0;
                for (let r = 0; r < rows; r++) {
                  for (let c = 0; c < cols; c++) {
                    const val = displayKernel[r][c];
                    heatData.push([c, r, val]);
                    if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
                  }
                }
                
                // Avoid visual map crashing if all zeros
                if (maxAbs === 0) maxAbs = 1;

                const option = {
                  tooltip: {
                    position: 'top',
                    formatter: function (params: any) {
                      return `输入节点 ${params.value[1]} → 神经元 ${params.value[0]}<br/>值: <b>${params.value[2].toFixed(4)}</b>`;
                    }
                  },
                  grid: { top: 30, bottom: 40, left: idx === 0 ? 90 : 60, right: 20 },
                  xAxis: { type: 'category', name: '本层神经元 (Output)', nameLocation: 'middle', nameGap: 25 },
                  yAxis: {
                    type: 'category',
                    name: idx === 0 ? '' : '上一层输入 (Input)',
                    nameLocation: 'middle',
                    nameGap: 40,
                    inverse: true,
                    // Only the first weight matrix consumes the raw 10 input features directly;
                    // deeper layers consume the previous layer's neuron outputs, which have no feature name.
                    ...(idx === 0 ? { data: FeatureNames.map(f => FeatureLabels[f]) } : {})
                  },
                  visualMap: {
                    min: -maxAbs,
                    max: maxAbs,
                    calculable: true,
                    orient: 'horizontal',
                    left: 'center',
                    bottom: 0,
                    inRange: { color: viewMode === 'delta' ? ['#7c3aed', '#f8fafc', '#ea580c'] : ['#1d4ed8', '#f8fafc', '#b91c1c'] }
                  },
                  series: [{
                    name: 'Weights',
                    type: 'heatmap',
                    data: heatData,
                    label: { show: false },
                    emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
                  }]
                };

                return (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-700 mb-2 border-b pb-2">{layerData.name}</h3>
                    
                    <div className="flex gap-4">
                      {/* Weights Heatmap */}
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-slate-500 mb-1 text-center">
                          权重矩阵 (W): {rows} × {cols}
                        </h4>
                        <div style={{ height: Math.max(300, rows * 20 + 100) }}>
                          <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '300px' }} />
                        </div>
                      </div>
                      
                      {/* Biases Array */}
                      <div className="w-48 bg-slate-50 p-3 rounded border border-slate-100 flex flex-col">
                        <h4 className="text-sm font-semibold text-slate-500 mb-2 border-b pb-1">
                          偏置项 (Bias)
                        </h4>
                        <div className="flex-1 overflow-y-auto">
                          {displayBias.map((b, i) => (
                            <div key={i} className="flex justify-between text-xs py-1 border-b border-slate-200/50 last:border-0">
                              <span className="text-slate-400">N_{i}</span>
                              <span className={`font-mono ${b > 0 ? (viewMode === 'delta' ? 'text-orange-600' : 'text-red-600') : (viewMode === 'delta' ? 'text-purple-600' : 'text-blue-600')}`}>
                                {b > 0 ? '+' : ''}{b.toFixed(3)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
