import React, { useMemo } from 'react';
import { useDataStore } from '../../store/useDataStore';
import { useTrainingStore } from '../../store/useTrainingStore';
import ReactECharts from 'echarts-for-react';
import { FruitNames, FruitColors, FeatureNames, FeatureLabels } from '../../core/fruitConfig';
import { DataTableViewer } from './DataTableViewer';

export const DataPanel: React.FC = () => {
  const { samplesPerClass, noiseScale, setSamplesPerClass, setNoiseScale, generateData, isGenerated, features, labels } = useDataStore();
  const { isTraining } = useTrainingStore();

  const [xFeature, setXFeature] = React.useState<number>(0); // weight
  const [yFeature, setYFeature] = React.useState<number>(4); // diameter

  // Prepare scatter plot data
  const scatterData = useMemo(() => {
    if (!isGenerated) return {};
    
    const series = FruitNames.map((fruit, idx) => {
      const dataPoints = features
        .map((f, i) => labels[i] === idx ? [f[xFeature], f[yFeature]] : null)
        .filter(Boolean);
      
      return {
        name: fruit,
        type: 'scatter',
        itemStyle: { color: FruitColors[fruit] },
        data: dataPoints,
        symbolSize: 6
      };
    });

    return {
      grid: { left: 40, right: 20, top: 20, bottom: 40 },
      tooltip: { trigger: 'item' },
      xAxis: { name: FeatureLabels[FeatureNames[xFeature]], nameLocation: 'middle', nameGap: 25 },
      yAxis: { name: FeatureLabels[FeatureNames[yFeature]], nameLocation: 'middle', nameGap: 25 },
      series
    };
  }, [features, labels, isGenerated, xFeature, yFeature]);

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        📊 数据生成模块
      </h2>
      
      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-slate-700 flex justify-between">
          <span>每类样本数量: {samplesPerClass}</span>
          <input 
            type="range" min="10" max="200" step="10" 
            value={samplesPerClass} 
            onChange={e => setSamplesPerClass(Number(e.target.value))}
            disabled={isTraining}
            className="w-1/2"
          />
        </label>
        
        <label className="text-sm font-medium text-slate-700 flex justify-between">
          <span>噪声系数: {noiseScale.toFixed(1)}x</span>
          <input 
            type="range" min="0.5" max="2.0" step="0.1" 
            value={noiseScale} 
            onChange={e => setNoiseScale(Number(e.target.value))}
            disabled={isTraining}
            className="w-1/2"
          />
        </label>

        <button 
          onClick={generateData}
          disabled={isTraining}
          className="mt-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-colors"
        >
          {isGenerated ? '重新生成数据' : '生成数据'}
        </button>
      </div>

      {isGenerated && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex gap-2 text-xs">
            <select value={xFeature} onChange={e => setXFeature(Number(e.target.value))} className="p-1 border rounded">
              {FeatureNames.map((f, i) => <option key={i} value={i}>{FeatureLabels[f]} (X)</option>)}
            </select>
            <select value={yFeature} onChange={e => setYFeature(Number(e.target.value))} className="p-1 border rounded">
              {FeatureNames.map((f, i) => <option key={i} value={i}>{FeatureLabels[f]} (Y)</option>)}
            </select>
          </div>
          <div className="h-48 w-full">
            <ReactECharts option={scatterData} style={{ height: '100%', width: '100%' }} />
          </div>
          <p className="text-xs text-slate-500 text-center mb-1">总样本数: {features.length} (80% 训练, 20% 测试)</p>
          <DataTableViewer />
        </div>
      )}
    </div>
  );
};
