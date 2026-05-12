import { useState, useCallback, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import { useTrainingStore } from '../store/useTrainingStore';
import { FruitNames, fruitConfig, FeatureNames, FeatureMaxValues } from '../core/fruitConfig';
import type { FruitName } from '../core/fruitConfig';

export function useInference() {
  const { model, activationModel, isTrained } = useTrainingStore();
  
  // Default values to the first fruit mean
  const defaultFeatures = FeatureNames.map(f => fruitConfig.Apple.features[f].mean);
  const [inputFeatures, setInputFeatures] = useState<number[]>(defaultFeatures);
  const [probabilities, setProbabilities] = useState<number[]>(Array(FruitNames.length).fill(0));
  const [activations, setActivations] = useState<number[][]>([]);

  const runInference = useCallback((features: number[]) => {
    if (!model || !activationModel || !isTrained) return;

    tf.tidy(() => {
      const normalizedFeatures = features.map((val, idx) => val / FeatureMaxValues[FeatureNames[idx]]);
      const inputTensor = tf.tensor2d([normalizedFeatures]);
      
      // Get probabilities
      const preds = model.predict(inputTensor) as tf.Tensor;
      const probArray = preds.dataSync();
      setProbabilities(Array.from(probArray));

      // Get intermediate activations
      const actOutputs = activationModel.predict(inputTensor) as tf.Tensor[];
      const actArrays = actOutputs.map(t => Array.from(t.dataSync()));
      setActivations(actArrays);
    });
  }, [model, activationModel, isTrained]);

  // Debounced inference when features change
  useEffect(() => {
    const timer = setTimeout(() => {
      runInference(inputFeatures);
    }, 50); // 50ms debounce
    return () => clearTimeout(timer);
  }, [inputFeatures, runInference]);

  const updateFeature = (index: number, value: number) => {
    const newFeatures = [...inputFeatures];
    newFeatures[index] = value;
    setInputFeatures(newFeatures);
  };

  const setTypicalSample = (fruitName: FruitName) => {
    const features = FeatureNames.map(f => fruitConfig[fruitName].features[f].mean);
    setInputFeatures(features);
  };

  const setRandomSample = () => {
    // We pick a random fruit, and apply noise like the training data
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
    setInputFeatures(features);
  };

  return {
    inputFeatures,
    probabilities,
    activations,
    updateFeature,
    setTypicalSample,
    setRandomSample,
    runInference
  };
}
