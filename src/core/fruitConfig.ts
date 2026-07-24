export const FruitNames = ['Apple', 'Orange', 'Banana', 'Pear', 'Mango', 'Kiwi'] as const;
export type FruitName = typeof FruitNames[number];

export const FeatureNames = [
  'weight',
  'colorR',
  'colorG',
  'colorB',
  'diameter',
  'sweetness',
  'hardness',
  'smoothness',
  'shapeIndex',
  'waterContent'
] as const;
export type FeatureName = typeof FeatureNames[number];

export const FeatureLabels: Record<FeatureName, string> = {
  weight: '重量 (g)',
  colorR: '红色 (R)',
  colorG: '绿色 (G)',
  colorB: '蓝色 (B)',
  diameter: '直径 (cm)',
  sweetness: '甜度 (1-10)',
  hardness: '硬度 (1-10)',
  smoothness: '光滑度 (1-10)',
  shapeIndex: '圆度指数 (0=细长, 1=浑圆)',
  waterContent: '水分 (1-10)'
};

export const FruitColors: Record<FruitName, string> = {
  Apple: '#FF4444',
  Orange: '#FF8C00',
  Banana: '#FFD700',
  Pear: '#C3E88D',
  Mango: '#FFB347',
  Kiwi: '#8B6914'
};

export const FruitEmojis: Record<FruitName, string> = {
  Apple: '🍎',
  Orange: '🍊',
  Banana: '🍌',
  Pear: '🍐',
  Mango: '🥭',
  Kiwi: '🥝'
};

export const FruitLabels: Record<FruitName, string> = {
  Apple: '苹果',
  Orange: '橙子',
  Banana: '香蕉',
  Pear: '梨',
  Mango: '芒果',
  Kiwi: '猕猴桃'
};

export const FeatureMaxValues: Record<FeatureName, number> = {
  weight: 400,
  colorR: 255,
  colorG: 255,
  colorB: 255,
  diameter: 15,
  sweetness: 10,
  hardness: 10,
  smoothness: 10,
  shapeIndex: 1,
  waterContent: 10
};

type FeatureDist = { mean: number; std: number };
type FruitProfile = { features: Record<FeatureName, FeatureDist> };

export const fruitConfig: Record<FruitName, FruitProfile> = {
  Apple: {
    features: {
      weight: { mean: 200, std: 25 },
      colorR: { mean: 210, std: 20 },
      colorG: { mean: 60, std: 15 },
      colorB: { mean: 50, std: 15 },
      diameter: { mean: 7.5, std: 0.8 },
      sweetness: { mean: 7, std: 0.5 },
      hardness: { mean: 8, std: 0.8 },
      smoothness: { mean: 9, std: 0.5 },
      shapeIndex: { mean: 0.90, std: 0.05 },
      waterContent: { mean: 6, std: 0.5 },
    }
  },
  Orange: {
    features: {
      weight: { mean: 165, std: 20 },
      colorR: { mean: 230, std: 15 },
      colorG: { mean: 140, std: 20 },
      colorB: { mean: 40, std: 12 },
      diameter: { mean: 6.5, std: 0.8 },
      sweetness: { mean: 6, std: 0.5 },
      hardness: { mean: 5, std: 0.7 },
      smoothness: { mean: 7, std: 0.8 },
      shapeIndex: { mean: 0.88, std: 0.05 },
      waterContent: { mean: 7, std: 0.5 },
    }
  },
  Banana: {
    features: {
      weight: { mean: 125, std: 15 },
      colorR: { mean: 210, std: 18 },
      colorG: { mean: 190, std: 18 },
      colorB: { mean: 60, std: 15 },
      diameter: { mean: 3.5, std: 0.3 },
      sweetness: { mean: 8, std: 0.5 },
      hardness: { mean: 3, std: 0.5 },
      smoothness: { mean: 8, std: 0.6 },
      shapeIndex: { mean: 0.35, std: 0.04 },
      waterContent: { mean: 4, std: 0.5 },
    }
  },
  Pear: {
    features: {
      weight: { mean: 200, std: 25 },
      colorR: { mean: 180, std: 25 },
      colorG: { mean: 180, std: 20 },
      colorB: { mean: 70, std: 18 },
      diameter: { mean: 7.0, std: 0.9 },
      sweetness: { mean: 7, std: 0.6 },
      hardness: { mean: 7, std: 0.8 },
      smoothness: { mean: 8, std: 0.7 },
      shapeIndex: { mean: 0.78, std: 0.06 },
      waterContent: { mean: 7, std: 0.6 },
    }
  },
  Mango: {
    features: {
      weight: { mean: 280, std: 35 },
      colorR: { mean: 230, std: 20 },
      colorG: { mean: 160, std: 22 },
      colorB: { mean: 50, std: 15 },
      diameter: { mean: 8.5, std: 1.0 },
      sweetness: { mean: 9, std: 0.5 },
      hardness: { mean: 4, std: 0.6 },
      smoothness: { mean: 6, std: 0.8 },
      shapeIndex: { mean: 0.70, std: 0.08 },
      waterContent: { mean: 7, std: 0.6 },
    }
  },
  Kiwi: {
    features: {
      weight: { mean: 80, std: 12 },
      colorR: { mean: 100, std: 20 },
      colorG: { mean: 110, std: 18 },
      colorB: { mean: 55, std: 15 },
      diameter: { mean: 4.0, std: 0.5 },
      sweetness: { mean: 6, std: 0.6 },
      hardness: { mean: 3, std: 0.6 },
      smoothness: { mean: 2, std: 0.5 },
      shapeIndex: { mean: 0.82, std: 0.06 },
      waterContent: { mean: 5, std: 0.5 },
    }
  }
};
