import React, { useEffect } from 'react';
import { useInference } from '../../hooks/useInference';
import { useTrainingStore } from '../../store/useTrainingStore';
import { FeatureNames, FeatureLabels, FruitNames, FruitEmojis, fruitConfig } from '../../core/fruitConfig';
import type { FruitName } from '../../core/fruitConfig';

export const InferencePanel: React.FC = () => {
  const { isTrained } = useTrainingStore();
  const { inputFeatures, probabilities, updateFeature, setTypicalSample, setRandomSample, runInference } = useInference();

  // Run initial inference when model is trained
  useEffect(() => {
    if (isTrained) {
      runInference(inputFeatures);
    }
  }, [isTrained, runInference]);

  const topPredictionIndex = probabilities.indexOf(Math.max(...probabilities));
  const topFruit = FruitNames[topPredictionIndex];
  const maxProb = probabilities[topPredictionIndex] || 0;

  return (
    <div className={`bg-white p-4 rounded-xl shadow-sm border flex flex-col gap-4 transition-colors ${isTrained ? 'border-slate-200' : 'border-slate-200 opacity-70 pointer-events-none'}`}>
      <h2 className="text-lg font-bold text-slate-800 flex items-center justify-between">
        <span>🎚️ 特征推理与预测</span>
        {!isTrained && <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">需先训练模型</span>}
      </h2>

      {/* Prediction Results */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col items-center">
        <div className="text-sm text-slate-500 mb-1">当前预测结果</div>
        <div className="text-4xl flex items-center gap-3">
          <span>{isTrained ? FruitEmojis[topFruit] : '❓'}</span>
          <span className="font-bold">{isTrained ? topFruit : '未预测'}</span>
        </div>
        <div className="text-xl font-mono mt-1 text-slate-700">
          {(maxProb * 100).toFixed(1)}% 置信度
        </div>
        
        {/* Probability Bars */}
        <div className="w-full mt-4 flex flex-col gap-2">
          {FruitNames.map((fruit, idx) => {
            const prob = probabilities[idx] || 0;
            return (
              <div key={fruit} className="flex items-center gap-2 text-xs">
                <span className="w-16 text-right flex items-center justify-end gap-1">
                  {FruitEmojis[fruit]} <span className="w-12">{fruit}</span>
                </span>
                <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${idx === topPredictionIndex ? 'bg-blue-600' : 'bg-blue-300'}`} 
                    style={{ width: `${prob * 100}%` }}
                  ></div>
                </div>
                <span className="w-10 text-right font-mono text-slate-600">{(prob * 100).toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button 
          onClick={setRandomSample}
          className="flex-1 py-1.5 px-3 bg-purple-100 hover:bg-purple-200 text-purple-700 text-sm font-semibold rounded transition-colors"
        >
          🎲 随机样本
        </button>
        <select 
          onChange={(e) => {
            if (e.target.value) setTypicalSample(e.target.value as FruitName);
            e.target.value = ''; // reset selection
          }}
          className="flex-1 py-1.5 px-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-sm font-semibold rounded transition-colors cursor-pointer outline-none"
        >
          <option value="">📋 典型样本 ▼</option>
          {FruitNames.map(f => <option key={f} value={f}>典型 {FruitEmojis[f]} {f}</option>)}
        </select>
      </div>

      {/* Feature Sliders */}
      <div className="flex flex-col gap-3 mt-2 overflow-y-auto pr-1 pb-2">
        {FeatureNames.map((feat, idx) => {
          // get overall min max across all fruits roughly
          let min = Infinity;
          let max = -Infinity;
          FruitNames.forEach(f => {
            const conf = fruitConfig[f].features[feat];
            min = Math.min(min, conf.mean - 3 * conf.std);
            max = Math.max(max, conf.mean + 3 * conf.std);
          });
          min = Math.max(0, min); // clamp below zero
          
          if (feat === 'colorR' || feat === 'colorG' || feat === 'colorB') { min = 0; max = 255; }
          if (feat === 'shapeIndex') { min = 0; max = 1; }

          return (
            <div key={feat} className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>{FeatureLabels[feat]}</span>
                <span className="font-mono bg-slate-100 px-1 rounded">{inputFeatures[idx]?.toFixed(2)}</span>
              </div>
              <input 
                type="range" 
                min={min} 
                max={max} 
                step={(max - min) / 100} 
                value={inputFeatures[idx] || 0}
                onChange={e => updateFeature(idx, Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
