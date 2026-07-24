import { useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDataStore } from '../store/useDataStore';
import { useModelStore } from '../store/useModelStore';
import { useInferenceStore } from '../store/useInferenceStore';
import { buildModel } from '../core/modelBuilder';
import { FruitNames, FeatureNames, FeatureMaxValues } from '../core/fruitConfig';

export function useTraining() {
  const dataStore = useDataStore();
  const modelStore = useModelStore();
  const trainStore = useTrainingStore();

  const startTraining = useCallback(async () => {
    if (!dataStore.isGenerated || dataStore.features.length === 0) return;

    trainStore.resetTraining();
    trainStore.setIsTraining(true);

    try {
      // Prepare and normalize data
      const normalizedFeatures = dataStore.features.map(sample => 
        sample.map((val, idx) => val / FeatureMaxValues[FeatureNames[idx]])
      );
      
      const xs = tf.tensor2d(normalizedFeatures);
      const ys = tf.oneHot(tf.tensor1d(dataStore.labels, 'int32'), FruitNames.length);

      // Shuffle and split data
      const numSamples = dataStore.features.length;
      const splitIdx = Math.floor(numSamples * 0.8);
      
      // We create indices, shuffle them, and gather
      const indicesArray = tf.util.createShuffledIndices(numSamples);
      const indices = tf.tensor1d(new Int32Array(indicesArray), 'int32');
      const shuffledXs = xs.gather(indices);
      const shuffledYs = ys.gather(indices);

      const xTrain = shuffledXs.slice([0, 0], [splitIdx, -1]);
      const yTrain = shuffledYs.slice([0, 0], [splitIdx, -1]);
      const xTest = shuffledXs.slice([splitIdx, 0], [numSamples - splitIdx, -1]);
      const yTest = shuffledYs.slice([splitIdx, 0], [numSamples - splitIdx, -1]);

      // Build model
      const actualNeurons = modelStore.neurons.slice(0, modelStore.hiddenLayers);
      const actualActivations = modelStore.activations.slice(0, modelStore.hiddenLayers);
      
      const { model, activationModel } = buildModel(actualNeurons, actualActivations, FruitNames.length);

      // Save initial weights before compilation and training
      const initialWeightsData = [];
      for (let i = 0; i < model.layers.length; i++) {
        const layer = model.layers[i];
        const w = layer.getWeights();
        if (w.length > 0) {
          initialWeightsData.push({
            name: `隐藏层 ${i + 1} (${layer.name})`,
            kernel: w[0].arraySync() as number[][],
            bias: w[1]?.arraySync() as number[]
          });
        }
      }
      trainStore.setInitialWeights(initialWeightsData);

      // Wire the model into the store before training starts (not after) so the
      // network graph can be refreshed epoch-by-epoch as the weights are learned.
      trainStore.setModels(model, activationModel);

      // Compile model
      let optimizer;
      if (modelStore.optimizer === 'adam') optimizer = tf.train.adam(modelStore.learningRate);
      else if (modelStore.optimizer === 'sgd') optimizer = tf.train.sgd(modelStore.learningRate);
      else optimizer = tf.train.rmsprop(modelStore.learningRate);

      model.compile({
        optimizer,
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      });

      // Train model
      await model.fit(xTrain, yTrain, {
        epochs: modelStore.epochs,
        batchSize: modelStore.batchSize,
        validationData: [xTest, yTest],
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            trainStore.setCurrentEpoch(epoch + 1);
            trainStore.addHistory({
              loss: logs?.loss ?? 0,
              acc: logs?.acc ?? 0,
              val_loss: logs?.val_loss ?? 0,
              val_acc: logs?.val_acc ?? 0
            });
            // Re-run inference on the current slider input with this epoch's updated
            // weights, so the network graph visibly changes while training runs.
            const inf = useInferenceStore.getState();
            inf.runInference(inf.inputFeatures);
            // Yield to UI thread to keep it responsive
            return new Promise(resolve => setTimeout(resolve, 0));
          }
        }
      });

      // Calculate final metrics and confusion matrix
      const trainEval = model.evaluate(xTrain, yTrain) as tf.Scalar[];
      const testEval = model.evaluate(xTest, yTest) as tf.Scalar[];
      
      const trainAcc = await trainEval[1].data();
      const testAcc = await testEval[1].data();

      // Confusion Matrix
      const preds = model.predict(xTest) as tf.Tensor;
      const predLabels = preds.argMax(-1);
      const trueLabels = yTest.argMax(-1);

      const cm = await tf.math.confusionMatrix(trueLabels as tf.Tensor1D, predLabels as tf.Tensor1D, FruitNames.length).array();

      trainStore.setResults(cm, trainAcc[0], testAcc[0]);
      trainStore.setIsTraining(false);
      trainStore.setIsTrained(true);

      // Run one inference pass immediately so the network graph and
      // prediction panel reflect the current slider values right away.
      const { inputFeatures, runInference } = useInferenceStore.getState();
      runInference(inputFeatures);

      // Cleanup tensors
      tf.dispose([xs, ys, indices, shuffledXs, shuffledYs, xTrain, yTrain, xTest, yTest, preds, predLabels, trueLabels]);
    } catch (e) {
      console.error("Training failed", e);
      trainStore.setIsTraining(false);
    }
  }, [dataStore, modelStore, trainStore]);

  return { startTraining };
}
