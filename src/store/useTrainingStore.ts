import { create } from 'zustand';
import * as tf from '@tensorflow/tfjs';

export interface LayerWeights {
  name: string;
  kernel: number[][];
  bias: number[];
}

interface TrainingState {
  isTraining: boolean;
  isTrained: boolean;
  currentEpoch: number;
  history: { loss: number; acc: number; val_loss: number; val_acc: number }[];
  model: tf.LayersModel | null;
  activationModel: tf.LayersModel | null;
  confusionMatrix: number[][] | null;
  initialWeights: LayerWeights[] | null;
  trainAcc: number;
  testAcc: number;
  setIsTraining: (is: boolean) => void;
  setIsTrained: (is: boolean) => void;
  setCurrentEpoch: (epoch: number) => void;
  addHistory: (record: { loss: number; acc: number; val_loss: number; val_acc: number }) => void;
  setModels: (model: tf.LayersModel, activationModel: tf.LayersModel) => void;
  setResults: (cm: number[][], trainAcc: number, testAcc: number) => void;
  setInitialWeights: (weights: LayerWeights[]) => void;
  resetTraining: () => void;
}

export const useTrainingStore = create<TrainingState>((set) => ({
  isTraining: false,
  isTrained: false,
  currentEpoch: 0,
  history: [],
  model: null,
  activationModel: null,
  confusionMatrix: null,
  initialWeights: null,
  trainAcc: 0,
  testAcc: 0,
  setIsTraining: (is) => set({ isTraining: is }),
  setIsTrained: (is) => set({ isTrained: is }),
  setCurrentEpoch: (epoch) => set({ currentEpoch: epoch }),
  addHistory: (record) => set((state) => ({ history: [...state.history, record] })),
  setModels: (model, activationModel) => set({ model, activationModel }),
  setResults: (cm, trainAcc, testAcc) => set({ confusionMatrix: cm, trainAcc, testAcc }),
  setInitialWeights: (weights) => set({ initialWeights: weights }),
  resetTraining: () => set({
    isTraining: false,
    isTrained: false,
    currentEpoch: 0,
    history: [],
    model: null,
    activationModel: null,
    confusionMatrix: null,
    initialWeights: null,
    trainAcc: 0,
    testAcc: 0
  })
}));
