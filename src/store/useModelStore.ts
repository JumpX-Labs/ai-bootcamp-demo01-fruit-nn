import { create } from 'zustand';

interface ModelState {
  hiddenLayers: number;
  neurons: number[];
  activations: string[];
  optimizer: string;
  learningRate: number;
  epochs: number;
  batchSize: number;
  setHiddenLayers: (layers: number) => void;
  setNeurons: (layerIndex: number, count: number) => void;
  setActivation: (layerIndex: number, activation: string) => void;
  setOptimizer: (opt: string) => void;
  setLearningRate: (lr: number) => void;
  setEpochs: (epochs: number) => void;
  setBatchSize: (size: number) => void;
}

export const useModelStore = create<ModelState>((set) => ({
  hiddenLayers: 2,
  neurons: [16, 8, 8],
  activations: ['relu', 'relu', 'relu'],
  optimizer: 'adam',
  learningRate: 0.01,
  epochs: 100,
  batchSize: 16,
  setHiddenLayers: (layers) => set({ hiddenLayers: layers }),
  setNeurons: (layerIndex, count) => set((state) => {
    const newNeurons = [...state.neurons];
    newNeurons[layerIndex] = count;
    return { neurons: newNeurons };
  }),
  setActivation: (layerIndex, activation) => set((state) => {
    const newActivations = [...state.activations];
    newActivations[layerIndex] = activation;
    return { activations: newActivations };
  }),
  setOptimizer: (opt) => set({ optimizer: opt }),
  setLearningRate: (lr) => set({ learningRate: lr }),
  setEpochs: (epochs) => set({ epochs }),
  setBatchSize: (size) => set({ batchSize: size }),
}));
