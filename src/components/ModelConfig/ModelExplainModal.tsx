import React, { useState } from 'react';
import { useModelStore } from '../../store/useModelStore';
import { useDataStore } from '../../store/useDataStore';

export const ModelExplainModal: React.FC = () => {
  const { hiddenLayers, neurons, activations, optimizer, learningRate, epochs, batchSize } = useModelStore();
  const { noiseScale } = useDataStore();
  const [isOpen, setIsOpen] = useState(false);

  // 计算模型总参数量
  let paramCount = 0;
  let prevSize = 10; // 输入层：10 维特征
  
  for (let i = 0; i < hiddenLayers; i++) {
    const layerNeurons = neurons[i];
    paramCount += (prevSize * layerNeurons) + layerNeurons; // Weight + Bias
    prevSize = layerNeurons;
  }
  paramCount += (prevSize * 6) + 6; // 输出层：6 类水果

  // 提取激活函数说明
  const currentActivation = activations[0];
  let actName = '';
  let actDesc = '';
  if (currentActivation === 'relu') {
    actName = 'ReLU (线性整流函数)';
    actDesc = '“只要信号 > 0 就放行，< 0 就无情归零”。它就像一个严格的门卫，屏蔽掉所有无用的负面信号，让这套“判断接力赛”跑得极快。';
  } else if (currentActivation === 'tanh') {
    actName = 'Tanh (双曲正切函数)';
    actDesc = '“情绪稳定器”。把信号强行压缩到 -1 到 1 之间。防止接力赛中某一个信号过大导致数据“爆表”。';
  } else if (currentActivation === 'sigmoid') {
    actName = 'Sigmoid (S型函数)';
    actDesc = '“概率转换器”。把信号压缩到 0 到 1 之间。但在深度网络中信号容易越传越弱，导致前面的层学不到东西（梯度消失）。';
  }

  // 提取优化器说明
  let optName = '';
  if (optimizer === 'adam') optName = 'Adam (自适应动量优化)';
  else if (optimizer === 'sgd') optName = 'SGD (随机梯度下降)';
  else if (optimizer === 'rmsprop') optName = 'RMSProp';

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full mt-4 py-2 px-4 bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold rounded-lg border border-teal-200 transition-colors flex justify-center items-center gap-2"
      >
        📖 读懂当前模型 (写给小白)
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-4 border-b flex justify-between items-center bg-teal-50">
              <h2 className="text-xl font-bold text-teal-800 flex items-center gap-2">
                📖 模型解剖室：真实工程里的这些词到底是什么意思？
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-700 text-3xl leading-none">&times;</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6 text-slate-700 leading-relaxed bg-white">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 架构部分 */}
                <div className="flex flex-col gap-6">
                  {/* 参数量 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-teal-500 pl-3">
                      1. 模型参数量：<span className="text-teal-600 font-mono text-xl">{paramCount}</span> 个推子
                    </h3>
                    <p className="text-sm">
                      如果把神经网络比作一个超级“调音台”，那参数（Weights & Biases）就是上面的推子和旋钮。我们这个微型网络有 <b>{paramCount}</b> 个推子。训练的本质，就是系统通过试错，一点点把这 {paramCount} 个推子推到了最佳组合位置。
                    </p>
                  </div>

                  {/* 隐藏层设置 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-indigo-500 pl-3">
                      2. 隐藏层节点数：信息漏斗
                    </h3>
                    <p className="text-sm">
                      你可能会问：<b>为什么第一层有 16 个节点，第二层变成了 8 个？</b><br/>
                      这被称为<b>“信息漏斗”</b>。输入有 10 个琐碎特征，我们在第一层给它 16 个节点，空间很大，让它尽情去捕捉“红+圆”、“黄+长条”等各种细碎的<b>初级组合</b>。<br/>
                      到了第二层缩减到 8 个节点，这是在强迫模型做<b>“浓缩抽象”</b>——抛弃没用的细节，把初级组合提纯成更高级的“果感（如香蕉感）”。层层提纯，直到最后输出 6 个水果类别。
                    </p>
                  </div>

                  {/* 激活函数 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-rose-500 pl-3">
                      3. 激活函数 (Activation)：{actName}
                    </h3>
                    <p className="text-sm">
                      如果仅仅是把特征相加，不管加几百层，数学上都等价于一层（线性叠加）。激活函数负责带来<b>非线性（弯折）</b>。没有它，AI 就不具备复杂的判断力。<br/>
                      <b>当前门卫的脾气：</b>{actDesc}
                    </p>
                  </div>
                </div>

                {/* 训练超参数部分 */}
                <div className="flex flex-col gap-6">
                  {/* 数据噪声 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-emerald-500 pl-3">
                      4. 数据质量：噪声系数 (Noise = {noiseScale})
                    </h3>
                    <p className="text-sm">
                      代表现实世界的<b>“混乱程度（数据离散度）”</b>。系数为 0 时，生成的水果千篇一律（理想乌托邦），闭着眼都能分类；系数越大，水果变异越严重（红苹果可能变绿变重），不同类别的特征严重重叠。<br/>
                      这是全场最重要的非技术启示：<b>如果数据本身是一团互相重叠的乱麻，再深再聪明的神经网络也不可能达到 100% 的准确率。数据的质量，直接锁死了 AI 智能的上限！</b>
                    </p>
                  </div>

                  {/* 优化器与学习率 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-amber-500 pl-3">
                      5. 优化器 ({optName}) 与 学习率 ({learningRate})
                    </h3>
                    <p className="text-sm">
                      <b>优化器：</b> 是负责寻找最佳推子位置的“导航员”。比如 <b>Adam</b> 就像一个带惯性的智能导航，遇到陡坡会冲得快，遇到坑知道减速拐弯；而 <b>SGD</b> 就像一个完全摸黑、只看脚下一步的人。<br/><br/>
                      <b>学习率：</b> 就是导航员<b>“每一次调推子的力度有多猛”</b>。力度太大（比如 0.1），推子容易推过头，永远找不到那个完美的刻度；力度太小（比如 0.0001），虽然精细，但可能要算到天荒地老。
                    </p>
                  </div>

                  {/* 批大小 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-blue-500 pl-3">
                      6. 批大小 (Batch Size = {batchSize})
                    </h3>
                    <p className="text-sm">
                      这决定了模型<b>“看几道题对一次答案”</b>。如果 Batch Size 是 32，意味着模型先一气儿看 32 个苹果/香蕉样本，算出这 32 个样本的整体平均误差，然后再去拨动推子。<br/>
                      为什么不看 1 个就拨 1 次推子？因为这 1 个样本可能是个变异的烂苹果，会导致推子被瞎带偏。而一气儿全看完再拨（全批量），电脑内存又会吃不消。所以<b>“看一批，改一次”</b>是真实工程里最稳妥的做法。
                    </p>
                  </div>

                  {/* 训练轮次 */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-md font-bold text-slate-800 mb-2 border-l-4 border-purple-500 pl-3">
                      7. 训练轮次 (Epochs = {epochs})
                    </h3>
                    <p className="text-sm">
                      就像高三复习，看一遍课本绝对记不住。<b>1 个 Epoch 代表“把世界上所有生成的样本，从头到尾完整看了一遍”</b>。<br/>
                      我们设定了 {epochs} 轮，意味着它要把这本题集反复刷 {epochs} 遍。但注意，如果题集太小而轮次设得极大，模型就会从“理解规律”变成“死记硬背每个样本的长相”，这在 AI 里被称为致命的<b>“过拟合 (Overfitting)”</b>。
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
};
