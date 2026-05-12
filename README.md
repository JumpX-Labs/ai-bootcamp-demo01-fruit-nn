# 🍎 熊布朗的 AI 实践课 Demo 01: 水果分类神经网络 (Fruit NN Playground)

[🌍 Read this in English](#english-version)

![Screenshot 1](src/assets/screenshot_1.png)
![Screenshot 2](src/assets/screenshot_2.png)

## 📖 这是什么？
这是 JumpX Labs **“熊布朗 AI 实战营”** 第一课的官方开源 Demo。
它是一款纯前端运行、零后端的**交互式神经网络可视化教学工具**。基于 React + TensorFlow.js 构建。

本系统旨在帮助初学者（即使没有数学或编程基础），通过直观的视觉交互，彻底理解深度学习的底层黑盒机制：
*   模型是如何通过几千万次试错，把特征组合成概念的？
*   隐藏层 (Hidden Layers)、权重 (Weights)、激活函数 (Activation) 在工程中到底是什么意思？
*   什么是数据偏见 (Data Bias)，它对 AI 有什么致命影响？

## 🚀 如何本地运行？

确保你的电脑上安装了 Node.js (推荐 v18+)。

```bash
# 1. 克隆本仓库
git clone https://github.com/JumpX-Labs/ai-bootcamp-demo01-fruit-nn.git

# 2. 进入项目目录
cd ai-bootcamp-demo01-fruit-nn

# 3. 安装依赖
npm install

# 4. 启动开发服务器
npm run dev
```
启动后，在浏览器中访问 `http://localhost:5173` 即可开始体验。

## 💡 如何学习和使用它？(核心交互流)

1.  **📊 生成训练数据**
    *   在左侧面板点击“生成数据”。你可以点击下方新增的 **“👀 查看完整数据表”** 按钮，直观感受模型即将学习的 10 维杂乱数据长什么样。
    *   *教学点：尝试调整“噪声系数”，感受数据质量（重叠度）对 AI 上限的致命影响。*
2.  **⚙️ 模型配置与训练**
    *   随意增减“隐藏层”数量和神经元。点击 **“📖 读懂当前模型”**，系统会为你算好当前的参数量，并用通俗的话解释你刚配好的这些参数是什么意思。
    *   点击“🚀 开始训练”，观察 Loss 曲线的收敛与混淆矩阵的生成。
3.  **🔬 查看神经元权重 (Weights)**
    *   训练完成后，点击 **“👀 查看模型权重”**。
    *   在弹窗中，切换到 **“变化量 (ΔW)”** 模式。你可以向学生清晰展示：在这个没有先验规则的模型里，它是如何一步步通过反向传播（调推子），把某些颜色的权重推高、把某些形状的权重拉低的。
4.  **🎛️ 实时推理与网络可视化**
    *   拖动右侧的 10 个特征滑块。
    *   观察中间 Canvas 画布：神经元节点的颜色（代表激活值）会随着你的滑动而**实时闪烁跳动**。这能最直观地体现网络是如何做特征过滤和信号接力传递的。

---

## 🎓 课后实战作业：修复 AI 的“偏见”

**🐞 翻车现象 (The Bug)：**
如果你在右侧的特征滑块中，强行拉出一个**“青苹果”**的特征（重量 200g，形状偏圆，但把“绿色”通道拉到最高，红色拉到最低）。
你会发现，屏幕下方的模型会非常自信地判定：**“这是梨 (Pear)！”**

**🤔 为什么会这样？**
这就是本课最核心的伦理工程学概念：**数据偏见 (Data Bias)**。
因为在系统默认生成的训练数据中，设定的所有苹果均值都是红色的（R=210, G=60）。模型在这个世界上，压根就没有见过青苹果！它只学到了“绿色的圆球大概率是梨”。

**🛠️ 你的任务 (Your Mission)：**
去源码里修复它！
1.  使用编辑器（如 VSCode）打开本项目中的 `src/core/fruitConfig.ts` 文件。
2.  找到 `fruitConfig` 变量下 `Apple` 的配置数据。
3.  发挥你的编程思维：修改苹果颜色的均值和方差，或者通过写代码给训练集同时塞入“红苹果”和“青苹果”的数据（实现多峰分布）。
4.  在本地重新刷新页面，重新训练模型。
5.  **验收标准**：在右侧输入青苹果特征，看看你的模型能否以 90% 以上的概率正确认出“青苹果”！

---

## 🐻 关于“熊布朗的 AI 实践课”

如果你对本项目背后的完整课程体系感兴趣，欢迎查看我们的实战营介绍：

<div align="center">
  <img src="src/assets/post_1.jpg" alt="Course Intro 1" width="48%" />
  <img src="src/assets/post_2.jpg" alt="Course Intro 2" width="48%" />
  <img src="src/assets/post_3.jpg" alt="Course Intro 3" width="48%" />
  <img src="src/assets/post_4.jpg" alt="Course Intro 4" width="48%" />
</div>

---
---

<a name="english-version"></a>

# 🍎 Xiong Bulang's AI Bootcamp Demo 01: Fruit NN Playground

## 📖 What is this?
This is the official open-source Demo for Lesson 1 of the **"Xiong Bulang AI Bootcamp"** by JumpX Labs.
It is an **interactive, browser-based Neural Network visualization tool** built with React and TensorFlow.js, requiring no backend setup.

It is designed to help absolute beginners intuitively grasp the "black-box" mechanics of deep learning:
* How does a model learn to combine features through millions of trial-and-error attempts?
* What do engineering terms like Hidden Layers, Weights, and Activation Functions actually mean?
* What is Data Bias, and why is it fatal to AI?

## 🚀 How to run locally?

Ensure you have Node.js installed (v18+ recommended).

```bash
git clone https://github.com/JumpX-Labs/ai-bootcamp-demo01-fruit-nn.git
cd ai-bootcamp-demo01-fruit-nn
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## 💡 How to use & study with it?

1. **📊 Generate Training Data**
   * Click "Generate Data" in the left panel. Use the **"View Full Data Table"** button to see the raw 10D dataset.
   * *Tip: Adjust the "Noise Scale" to understand how data quality and overlap affect the maximum capability of any AI model.*
2. **⚙️ Configure & Train**
   * Tweak the hidden layers and neurons. Click **"Understand Current Model"** to get a dynamic calculation of the parameter count and beginner-friendly explanations of your current architecture.
   * Click "Start Training" and watch the Loss curve and Confusion Matrix converge in real-time.
3. **🔬 Inspect Model Weights**
   * Post-training, click **"View Model Weights"**.
   * Switch to the **"Delta (ΔW)"** view. This highlights exactly how the optimizer "pushed the sliders" during backpropagation to learn features.
4. **🎛️ Real-time Inference & Vis**
   * Drag the 10 feature sliders on the right.
   * Watch the center Canvas: The hidden layer neurons' colors (activations) will flash and shift in real-time as you tweak the inputs, perfectly illustrating signal propagation.

---

## 🎓 Homework: Fixing the AI's "Bias"

**🐞 The Phenomenon:**
If you manually set the sliders to represent a **"Green Apple"** (apple-like weight/shape, but max out Green and minimize Red), the model will confidently predict that it is a **"Pear"**.

**🤔 Why?**
This demonstrates a critical concept: **Data Bias**. 
The default data generator strictly simulates *Red* apples (R=210, G=60). The model has never seen a green apple during training! It only knows that "green round things are usually pears."

**🛠️ Your Mission:**
Fix this in the code!
1. Open `src/core/fruitConfig.ts` in your editor.
2. Locate the `Apple` configuration.
3. Modify the data generation logic. Either change the color distribution or rewrite the generation step to inject a mix of both "Red" and "Green" apple samples into the dataset.
4. Restart the app and retrain your model.
5. **Success Criteria**: Input the exact same green apple features into the sliders. Your model should now confidently predict "Apple" with >90% probability!
