import * as THREE from 'three';
import { TexturePreset } from '../types/viewer.ts';

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getProceduralTexture(
  preset: TexturePreset,
  maxAnisotropy: number = 8
): THREE.Texture | null {
  if (preset === 'none') return null;

  if (textureCache.has(preset)) {
    return textureCache.get(preset)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  switch (preset) {
    case 'brushed': {
      // Brushed metal texture with linear micro-grooves
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 5000; i++) {
        const y = Math.random() * 512;
        const length = 40 + Math.random() * 200;
        const x = Math.random() * 512;
        const alpha = 0.04 + Math.random() * 0.12;
        const shade = Math.random() > 0.5 ? 255 : 40;
        ctx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
        ctx.lineWidth = 1 + Math.random() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + length, y);
        ctx.stroke();
      }
      break;
    }

    case 'carbon': {
      // Carbon fiber 2x2 twill weave
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, 512, 512);

      const step = 32;
      for (let y = 0; y < 512; y += step) {
        for (let x = 0; x < 512; x += step) {
          const isAlt = ((x / step) + (y / step)) % 2 === 0;
          ctx.fillStyle = isAlt ? '#27272a' : '#09090b';
          ctx.fillRect(x, y, step, step);

          // Diagonal weave lines
          ctx.strokeStyle = isAlt ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + step, y + step);
          ctx.stroke();
        }
      }
      break;
    }

    case 'wood': {
      // Luxury Walnut / Teak woodgrain
      ctx.fillStyle = '#6c4424';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#533217';
      for (let y = 0; y < 512; y += 4) {
        ctx.lineWidth = 1 + Math.sin(y * 0.08) * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 512; x += 32) {
          const offset = Math.sin((x + y) * 0.02) * 8 + Math.cos(x * 0.015) * 4;
          ctx.lineTo(x, y + offset);
        }
        ctx.stroke();
      }
      break;
    }

    case 'marble': {
      // Carrara White marble with organic veins
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 512);

      // Vein paths
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.lineWidth = 3;
      for (let v = 0; v < 6; v++) {
        let cx = Math.random() * 512;
        let cy = 0;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        while (cy < 512) {
          cx += (Math.random() - 0.5) * 40;
          cy += 20 + Math.random() * 30;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
      break;
    }

    case 'hex': {
      // High-tech sci-fi hexagonal grid
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);

      const r = 24;
      const h = r * Math.sqrt(3);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;

      for (let y = -r; y < 512 + r; y += h) {
        for (let x = -r; x < 512 + r; x += r * 3) {
          drawHex(ctx, x, y, r);
          drawHex(ctx, x + r * 1.5, y + h / 2, r);
        }
      }
      break;
    }

    case 'leather': {
      // Stippled pebble-grain leather
      ctx.fillStyle = '#292524';
      ctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 8000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const radius = 1 + Math.random() * 2.5;
        const bright = Math.random() > 0.4;
        ctx.fillStyle = bright ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 16);
  texture.needsUpdate = true;

  textureCache.set(preset, texture);
  return texture;
}

function drawHex(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = x + r * Math.cos(angle);
    const py = y + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}
