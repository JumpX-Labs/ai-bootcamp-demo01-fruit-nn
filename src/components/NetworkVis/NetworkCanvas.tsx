import React, { useEffect, useRef } from 'react';
import { useModelStore } from '../../store/useModelStore';
import { useInferenceStore } from '../../store/useInferenceStore';
import { FruitNames, FruitColors, FeatureNames, FeatureMaxValues } from '../../core/fruitConfig';

interface Node {
  x: number;
  y: number;
  layerIdx: number;
  nodeIdx: number;
  label?: string;
  color?: string;
}

export const NetworkCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { hiddenLayers, neurons } = useModelStore();
  const { activations, probabilities, inputFeatures } = useInferenceStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas
    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let animationFrameId: number;

    const render = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Calculate layer sizes
      const layerSizes = [
        10, // Input layer
        ...neurons.slice(0, hiddenLayers), // Hidden layers
        6  // Output layer
      ];

      const width = canvas.width;
      const height = canvas.height;
      const paddingX = 60;
      const paddingY = 40;
      
      const usableWidth = width - 2 * paddingX;
      const usableHeight = height - 2 * paddingY;
      
      const layerSpacing = usableWidth / (layerSizes.length - 1);

      // 2. Compute node positions
      const nodes: Node[][] = layerSizes.map((size, layerIdx) => {
        const x = paddingX + layerIdx * layerSpacing;
        // Vertically center smaller layers
        const layerHeight = size === 1 ? 0 : usableHeight;
        const nodeSpacing = size === 1 ? 0 : layerHeight / (size - 1);
        const startY = paddingY + (usableHeight - layerHeight) / 2;

        return Array.from({ length: size }, (_, nodeIdx) => {
          let label = '';
          let color = '#fff';
          if (layerIdx === 0) {
            label = FeatureNames[nodeIdx].slice(0, 3).toUpperCase();
          } else if (layerIdx === layerSizes.length - 1) {
            label = FruitNames[nodeIdx];
            color = FruitColors[FruitNames[nodeIdx]];
          }
          return { x, y: startY + nodeIdx * nodeSpacing, layerIdx, nodeIdx, label, color };
        });
      });

      // 3. Draw connections (links)
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(200, 200, 200, 0.4)';
      
      for (let l = 0; l < nodes.length - 1; l++) {
        const currentLayer = nodes[l];
        const nextLayer = nodes[l + 1];
        
        // Performance: Don't draw too many lines if it's too dense, but 32x32 is ~1024 lines, canvas can handle it.
        for (const u of currentLayer) {
          for (const v of nextLayer) {
            ctx.beginPath();
            ctx.moveTo(u.x, u.y);
            ctx.lineTo(v.x, v.y);
            ctx.stroke();
          }
        }
      }

      // Helper for activation color mapping
      const getActivationColor = (val: number, max: number = 1) => {
        const normalized = Math.min(Math.max(val / max, 0), 1);
        // Interpolate from light gray #F0F0F0 to deep blue #1A56DB
        // F0 = 240, 1A = 26
        // F0 = 240, 56 = 86
        // F0 = 240, DB = 219
        const r = Math.round(240 + normalized * (26 - 240));
        const g = Math.round(240 + normalized * (86 - 240));
        const b = Math.round(240 + normalized * (219 - 240));
        return `rgb(${r}, ${g}, ${b})`;
      };

      // 4. Draw nodes
      for (let l = 0; l < nodes.length; l++) {
        for (let i = 0; i < nodes[l].length; i++) {
          const node = nodes[l][i];
          
          let radius = 10;
          let fillColor = '#F0F0F0';
          let strokeColor = '#9ca3af';

          // Map activation to color
          if (l === 0) {
            // Input layer
            // Simple normalization for visualization: assume input is mostly 0-255 or 0-1
            const val = inputFeatures[i] || 0;
            const maxVal = FeatureMaxValues[FeatureNames[i]]; 
            fillColor = getActivationColor(val, maxVal);
          } else if (l === nodes.length - 1) {
            // Output layer
            const prob = probabilities[i] || 0;
            radius = 10 + prob * 15; // Size scales with probability
            if (prob > 0.5) strokeColor = node.color || '#000';
            // Mix original fruit color with white based on probability
            ctx.globalAlpha = 0.2 + prob * 0.8;
            fillColor = node.color || '#ccc';
          } else {
            // Hidden layer
            // activations array only contains hidden layer outputs, not input or final output
            // wait, useInference activationModel outputs all hidden layers.
            const actLayer = activations[l - 1]; 
            const val = actLayer ? actLayer[i] : 0;
            fillColor = getActivationColor(val, 2.0); // Assume max activation is around 2 for vis
          }

          ctx.beginPath();
          ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
          ctx.fillStyle = fillColor;
          ctx.fill();
          
          ctx.globalAlpha = 1.0;
          ctx.lineWidth = 2;
          ctx.strokeStyle = strokeColor;
          ctx.stroke();

          // Draw labels
          if (node.label) {
            ctx.fillStyle = '#4b5563';
            ctx.font = '10px sans-serif';
            ctx.textAlign = l === 0 ? 'right' : 'left';
            ctx.textBaseline = 'middle';
            const textX = l === 0 ? node.x - 15 : node.x + radius + 8;
            ctx.fillText(node.label, textX, node.y);
            
            // Output probabilities
            if (l === nodes.length - 1) {
               ctx.fillStyle = '#6b7280';
               ctx.font = '9px monospace';
               const prob = probabilities[i] || 0;
               ctx.fillText(`${(prob*100).toFixed(0)}%`, textX, node.y + 12);
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [hiddenLayers, neurons, activations, probabilities, inputFeatures]);

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full min-h-[400px]">
      <h2 className="text-lg font-bold text-slate-800 mb-2">
        🧠 神经网络实时激活状态
      </h2>
      <div ref={containerRef} className="flex-1 w-full bg-slate-50/50 rounded-lg border border-slate-100 overflow-hidden relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
};
