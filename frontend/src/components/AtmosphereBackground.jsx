import React, { useEffect, useRef } from 'react';
import './AtmosphereBackground.css';

/**
 * AtmosphereBackground - FIXED Theme Palette as requested by the user:
 * - Brightly Orange: #ff1e00
 * - Dimly Blue: #e8f9fd
 * - Alert/Highlight Green: #59ce8f
 *
 * NOTE: Background color remains strictly FIXED and does NOT change when AQI updates.
 */
export function AtmosphereBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particleCount = 45;
    const particles = [];

    // Harmonized particle colors: Teal (#8AA29E), Ice (#E3F2FD), Rose-soft (#FF8A94), Pure White
    const particleColors = [
      { r: 138, g: 162, b: 158 }, // #8AA29E (Muted Teal)
      { r: 227, g: 242, b: 253 }, // #E3F2FD (Alice Blue / Ice)
      { r: 255, g: 138, b: 148 }, // #FF8A94 (Rose soft)
      { r: 255, g: 255, b: 255 }  // Pure white shimmer
    ];

    for (let i = 0; i < particleCount; i++) {
      const color = particleColors[i % particleColors.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 1.2,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.45 + 0.15,
        color
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${p.alpha})`;
        ctx.shadowBlur = 4;
        ctx.shadowColor = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, 0.5)`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="atmosphere-container fixed-brand-palette" aria-hidden="true">
      {/* Ambient Celestial Glow using Brightly Orange & Highlight Green */}
      <div className="celestial-orb fixed-orb" />

      {/* Gentle Atmospheric Fog Streams */}
      <div className="fog-layer fog-layer-1" />
      <div className="fog-layer fog-layer-2" />

      {/* Ambient Floating Shimmer Canvas */}
      <canvas ref={canvasRef} className="atmosphere-canvas" />

      {/* Vignette Layer for readability */}
      <div className="atmosphere-vignette" />
    </div>
  );
}
