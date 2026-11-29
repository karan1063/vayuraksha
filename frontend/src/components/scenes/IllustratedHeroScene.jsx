import React from 'react';
import { SceneGood } from './SceneGood';
import { SceneAverage } from './SceneAverage';
import { SceneSerious } from './SceneSerious';
import './IllustratedScenes.css';

/**
 * Returns the scene key from a given AQI value:
 * 1) GOOD (0-50)
 * 2) AVERAGE (51-150)
 * 3) SERIOUS (151+)
 */
export function getSceneFromAqi(aqi) {
  if (aqi === null || aqi === undefined || isNaN(aqi)) {
    return 'average';
  }
  const val = Number(aqi);
  if (val <= 50) return 'good';
  if (val <= 150) return 'average';
  return 'serious';
}

export function IllustratedHeroScene({ aqi = 0, city = '' }) {
  const activeScene = getSceneFromAqi(aqi);
  const isDelhi = Boolean(city && city.toLowerCase().includes('delhi'));

  return (
    <div className="illustrated-hero-scene-wrapper" aria-hidden="true">
      {/* Scene 1: Good (0-50) */}
      <div className={`scene-layer ${activeScene === 'good' ? 'active' : ''}`}>
        <SceneGood />
      </div>

      {/* Scene 2: Average (51-150) */}
      <div className={`scene-layer ${activeScene === 'average' ? 'active' : ''}`}>
        <SceneAverage isDelhi={isDelhi} />
      </div>

      {/* Scene 3: Serious (151+) */}
      <div className={`scene-layer ${activeScene === 'serious' ? 'active' : ''}`}>
        <SceneSerious />
      </div>
    </div>
  );
}
