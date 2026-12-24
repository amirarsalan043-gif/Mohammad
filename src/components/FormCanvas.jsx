import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Gauge } from 'lucide-react';
import { ExercisePlayer } from '../lib/animator';

function getThemeMainColor() {
  try {
    const val = getComputedStyle(document.documentElement).getPropertyValue('--main-color').trim();
    return val || '#bc511c';
  } catch {
    return '#bc511c';
  }
}

export function FormCanvas({ animKey, accent }) {
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [phaseText, setPhaseText] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const resolvedAccent = accent || getThemeMainColor();
    const player = new ExercisePlayer(canvas, animKey, resolvedAccent, (text) => {
      setPhaseText(text);
    });
    playerRef.current = player;
    setPlaying(true);
    setSlow(false);
    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [animKey, accent]);

  const togglePlay = () => {
    const next = !playing;
    setPlaying(next);
    playerRef.current?.setPlaying(next);
  };

  const toggleSlow = () => {
    const next = !slow;
    setSlow(next);
    playerRef.current?.setSpeed(next ? 0.5 : 1);
  };

  return (
    <div className="form-canvas-wrap">
      <canvas ref={canvasRef} width={360} height={205} className="form-canvas" />
      <div className="form-canvas-bar">
        <span className="form-phase-text">{phaseText || 'Neutral Spine Form Guide'}</span>
        <div className="form-canvas-btns">
          <button type="button" className="mini-icon-btn" onClick={togglePlay} title={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            type="button"
            className={`mini-icon-btn ${slow ? 'active' : ''}`}
            onClick={toggleSlow}
            title="Toggle 0.5x slow motion"
          >
            <Gauge size={13} />
            <span>{slow ? '0.5×' : '1×'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
