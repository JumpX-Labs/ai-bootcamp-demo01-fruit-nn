import { fruitConfig, FeatureNames } from './fruitConfig';
import type { FruitName, FeatureName } from './fruitConfig';

export function generateSamples(
  fruits: FruitName[],
  nPerClass: number,
  noiseScale: number = 1.0
): { features: number[][]; labels: number[] } {
  const features: number[][] = [];
  const labels: number[] = [];

  fruits.forEach((fruit, classIndex) => {
    const config = fruitConfig[fruit];
    for (let i = 0; i < nPerClass; i++) {
      const sample: number[] = [];
      FeatureNames.forEach((feat: FeatureName) => {
        const { mean, std } = config.features[feat];
        // Box-Muller method for normal distribution
        const u1 = Math.random() || 1e-8; // avoid 0
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        let value = mean + z * std * noiseScale;
        
        // Truncate some values to keep them reasonable
        if (feat === 'colorR' || feat === 'colorG' || feat === 'colorB') {
          value = Math.max(0, Math.min(255, value));
        } else if (feat === 'shapeIndex') {
          value = Math.max(0, Math.min(1, value));
        } else {
          value = Math.max(0, value); // truncate negative values
        }
        
        sample.push(value);
      });
      features.push(sample);
      labels.push(classIndex);
    }
  });

  return { features, labels };
}
