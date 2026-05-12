import * as tf from '@tensorflow/tfjs';

export function buildModel(
  hiddenLayers: number[],
  activations: string[],
  numClasses: number
) {
  // We use Functional API to easily create a model that outputs intermediate activations
  const input = tf.input({ shape: [10] });
  let x = input;
  const layerOutputs: tf.SymbolicTensor[] = [];

  for (let i = 0; i < hiddenLayers.length; i++) {
    x = tf.layers.dense({
      units: hiddenLayers[i],
      activation: activations[i] as any,
      name: `hidden_${i + 1}`
    }).apply(x) as tf.SymbolicTensor;
    layerOutputs.push(x);
  }

  const output = tf.layers.dense({
    units: numClasses,
    activation: 'softmax',
    name: 'output'
  }).apply(x) as tf.SymbolicTensor;
  layerOutputs.push(output);

  const model = tf.model({ inputs: input, outputs: output });
  const activationModel = tf.model({ inputs: input, outputs: layerOutputs });

  return { model, activationModel };
}
