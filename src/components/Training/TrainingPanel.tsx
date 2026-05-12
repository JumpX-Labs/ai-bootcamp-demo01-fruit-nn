import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTrainingStore } from '../../store/useTrainingStore';
import { FruitNames, FruitEmojis } from '../../core/fruitConfig';

export const TrainingPanel: React.FC = () => {
  const { history, confusionMatrix, isTrained, trainAcc, testAcc } = useTrainingStore();

  const lossOptions = useMemo(() => {
    return {
      grid: { left: 50, right: 50, top: 30, bottom: 30 },
      tooltip: { trigger: 'axis' },
      legend: { data: ['Train Loss', 'Train Acc', 'Test Val Acc'], bottom: 0 },
      xAxis: { type: 'category', data: history.map((_, i) => i + 1) },
      yAxis: [
        { type: 'value', name: 'Loss', position: 'left' },
        { type: 'value', name: 'Accuracy', position: 'right', min: 0, max: 1 }
      ],
      series: [
        { name: 'Train Loss', type: 'line', data: history.map(h => h.loss), smooth: true, yAxisIndex: 0 },
        { name: 'Train Acc', type: 'line', data: history.map(h => h.acc), smooth: true, yAxisIndex: 1 },
        { name: 'Test Val Acc', type: 'line', data: history.map(h => h.val_acc), smooth: true, yAxisIndex: 1 }
      ]
    };
  }, [history]);

  const cmOptions = useMemo(() => {
    if (!confusionMatrix) return {};
    
    // Convert 2D array to ECharts heatmap format
    const data = [];
    for (let i = 0; i < FruitNames.length; i++) {
      for (let j = 0; j < FruitNames.length; j++) {
        data.push([j, i, confusionMatrix[i][j] || 0]);
      }
    }

    const labels = FruitNames.map(f => FruitEmojis[f] + ' ' + f);

    return {
      tooltip: { position: 'top' },
      grid: { top: 30, bottom: 40, left: 60, right: 20 },
      xAxis: { type: 'category', data: labels, axisLabel: { interval: 0, rotate: 30 }, name: '预测类别', nameLocation: 'middle', nameGap: 30 },
      yAxis: { type: 'category', data: labels, name: '真实类别', nameLocation: 'middle', nameGap: 45 },
      visualMap: {
        min: 0,
        max: Math.max(...data.map(d => d[2] as number), 1),
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: -10,
        inRange: { color: ['#f8fafc', '#3b82f6', '#1d4ed8'] }
      },
      series: [{
        name: '混淆矩阵',
        type: 'heatmap',
        data: data,
        label: { show: true },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
        }
      }]
    };
  }, [confusionMatrix]);

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-4 h-full">
      <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        📈 训练结果评估
      </h2>
      
      {history.length > 0 ? (
        <div className="h-64">
          <ReactECharts option={lossOptions} style={{ height: '100%', width: '100%' }} />
        </div>
      ) : (
        <div className="h-64 flex items-center justify-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
          请先进行模型训练
        </div>
      )}

      {isTrained && (
        <>
          <div className="flex justify-around p-3 bg-green-50 text-green-800 rounded-lg text-sm font-semibold border border-green-200">
            <span>✅ 训练完成</span>
            <span>训练集准确率: {(trainAcc * 100).toFixed(1)}%</span>
            <span>测试集准确率: {(testAcc * 100).toFixed(1)}%</span>
          </div>

          <h3 className="text-md font-bold text-slate-700 mt-2">混淆矩阵 (测试集)</h3>
          <div className="flex-1 min-h-[300px]">
            <ReactECharts option={cmOptions} style={{ height: '100%', width: '100%' }} />
          </div>
        </>
      )}
    </div>
  );
};
