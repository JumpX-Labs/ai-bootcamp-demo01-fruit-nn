import { create } from 'zustand';
import * as tf from '@tensorflow/tfjs';
import { useTrainingStore } from './useTrainingStore';
import { FruitNames, fruitConfig, FeatureNames, FeatureMaxValues } from '../core/fruitConfig';
import type { FruitName } from '../core/fruitConfig';

interface InferenceState {
  inputFeatures: number[];
  probabilities: number[];
  activations: number[][];
  runInference: (features: number[]) => void;
  updateFeature: (index: number, value: number) => void;
  setTypicalSample: (fruitName: FruitName) => void;
  setRandomSample: () => void;
}

const defaultFeatures = FeatureNames.map(f => fruitConfig.Apple.features[f].mean);

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleInference(get: () => InferenceState) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => get().runInference(get().inputFeatures), 50);
}

export const useInferenceStore = create<InferenceState>((set, get) => ({
  inputFeatures: defaultFeatures,
  probabilities: Array(FruitNames.length).fill(0),
  activations: [],

  runInference: (features) => {
    // Deliberately does not gate on isTrained: during training we call this once per
    // epoch so the network graph visibly updates as the weights are learned, before
    // the model is officially "trained".
    const { model, activationModel } = useTrainingStore.getState();
    if (!model || !activationModel) return;

    tf.tidy(() => {
      const normalizedFeatures = features.map((val, idx) => val / FeatureMaxValues[FeatureNames[idx]]);
      const inputTensor = tf.tensor2d([normalizedFeatures]);

      const preds = model.predict(inputTensor) as tf.Tensor;
      const probArray = preds.dataSync();

      const actOutputs = activationModel.predict(inputTensor) as tf.Tensor[];
      const actArrays = actOutputs.map(t => Array.from(t.dataSync()));

      set({ probabilities: Array.from(probArray), activations: actArrays });
    });
  },

  updateFeature: (index, value) => {
    const newFeatures = [...get().inputFeatures];
    newFeatures[index] = value;
    set({ inputFeatures: newFeatures });
    scheduleInference(get);
  },

  setTypicalSample: (fruitName: FruitName) => {
    const features = FeatureNames.map(f => fruitConfig[fruitName].features[f].mean);
    set({ inputFeatures: features });
    scheduleInference(get);
  },

  setRandomSample: () => {
    const randomFruit = FruitNames[Math.floor(Math.random() * FruitNames.length)];
    const features = FeatureNames.map(f => {
      const { mean, std } = fruitConfig[randomFruit].features[f];
      const u1 = Math.random() || 1e-8;
      const u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      let val = mean + z * std;
      if (f === 'colorR' || f === 'colorG' || f === 'colorB') {
        val = Math.max(0, Math.min(255, val));
      } else if (f === 'shapeIndex') {
        val = Math.max(0, Math.min(1, val));
      } else {
        val = Math.max(0, val);
      }
      return val;
    });
    set({ inputFeatures: features });
    scheduleInference(get);
  },
}));
