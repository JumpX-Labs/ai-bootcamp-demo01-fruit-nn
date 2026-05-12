import React, { useState } from 'react';
import { useDataStore } from '../../store/useDataStore';
import { FruitNames, FruitEmojis, FeatureNames, FeatureLabels } from '../../core/fruitConfig';

export const DataTableViewer: React.FC = () => {
  const { features, labels, isGenerated } = useDataStore();
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const rowsPerPage = 100;

  if (!isGenerated || features.length === 0) return null;

  const totalPages = Math.ceil(features.length / rowsPerPage);
  const currentData = features.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="mt-2 py-1.5 px-3 bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium rounded border border-blue-200 transition-colors text-sm w-full flex justify-center items-center gap-2"
      >
        👀 查看完整数据表 ({features.length}条)
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">📋 生成数据明细表</h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-700 text-3xl leading-none">&times;</button>
            </div>
            
            <div className="p-4 bg-blue-50/50 border-b border-slate-200 text-sm text-slate-600">
              💡 <b>教学提示：</b> 这里展示了系统刚刚基于正态分布随机生成的全部虚拟水果数据。你可以看到每一条数据（代表一个水果样本）对应的 10 个特征的具体数值。模型正是通过学习这些杂乱无章的数字，找出了每个类别背后的隐藏规律。
            </div>

            <div className="p-0 overflow-auto flex-1 bg-white relative">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="text-xs text-slate-700 bg-slate-100 sticky top-0 shadow-sm z-10">
                  <tr>
                    <th className="px-4 py-3 border-b whitespace-nowrap">ID</th>
                    <th className="px-4 py-3 border-b whitespace-nowrap">水果类别 (Label)</th>
                    {FeatureNames.map(f => (
                      <th key={f} className="px-4 py-3 border-b whitespace-nowrap">{FeatureLabels[f]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentData.map((feat, idx) => {
                    const globalIdx = (page - 1) * rowsPerPage + idx;
                    const fruitLabel = FruitNames[labels[globalIdx]];
                    return (
                      <tr key={globalIdx} className="border-b hover:bg-slate-50">
                        <td className="px-4 py-2 text-slate-400">#{globalIdx + 1}</td>
                        <td className="px-4 py-2 font-medium whitespace-nowrap">
                          {FruitEmojis[fruitLabel]} {fruitLabel}
                        </td>
                        {feat.map((val, i) => (
                          <td key={i} className="px-4 py-2 font-mono text-slate-600 whitespace-nowrap">
                            {val.toFixed(2)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-3 border-t bg-slate-50 flex justify-between items-center text-sm">
              <span className="text-slate-600">
                共 <b>{features.length}</b> 条数据，当前显示第 <b>{(page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, features.length)}</b> 条
              </span>
              <div className="flex gap-2">
                <button 
                  disabled={page === 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-4 py-1.5 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
                >
                  上一页
                </button>
                <span className="px-4 py-1.5 text-slate-700 font-medium bg-slate-200/50 rounded">
                  {page} / {totalPages}
                </span>
                <button 
                  disabled={page === totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-4 py-1.5 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
                >
                  下一页
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
