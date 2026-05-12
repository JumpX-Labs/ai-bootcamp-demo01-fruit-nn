import { create } from 'zustand';
import { generateSamples } from '../core/dataGenerator';
import { FruitNames } from '../core/fruitConfig';

interface DataState {
  samplesPerClass: number;
  noiseScale: number;
  features: number[][];
  labels: number[];
  isGenerated: boolean;
  setSamplesPerClass: (val: number) => void;
  setNoiseScale: (val: number) => void;
  generateData: () => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  samplesPerClass: 50,
  noiseScale: 1.0,
  features: [],
  labels: [],
  isGenerated: false,
  setSamplesPerClass: (val) => set({ samplesPerClass: val }),
  setNoiseScale: (val) => set({ noiseScale: val }),
  generateData: () => {
    const { samplesPerClass, noiseScale } = get();
    const { features, labels } = generateSamples([...FruitNames], samplesPerClass, noiseScale);
    set({ features, labels, isGenerated: true });
  }
}));
