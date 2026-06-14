/**
 * Clean Web Audio API organic synthesizer.
 * Completely client-side synthesizer for audio alerts mapped directly to preset audio sliders.
 * Replaces external static audio files for bulletproof reliability.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playTriggerSound(volumePercent: number) {
  try {
    const ctx = getAudioContext();
    const gainNode = ctx.createGain();
    const osc = ctx.createOscillator();
    
    osc.type = 'triangle'; // Organic warm sound, no modern aggressive synth/lasers
    osc.frequency.setValueAtTime(330, ctx.currentTime); // E note
    osc.frequency.exponentialRampToValueAtTime(550, ctx.currentTime + 0.15);
    
    const vol = (volumePercent / 100) * 0.15; // capped safety multiplier
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (error) {
    console.warn("Audio Context block or unsupported browser: ", error);
  }
}

export function playSuccessSound(volumePercent: number) {
  try {
    const ctx = getAudioContext();
    const gainNode = ctx.createGain();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    
    const vol = (volumePercent / 100) * 0.2;
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
    osc1.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
    osc2.frequency.exponentialRampToValueAtTime(392.00, ctx.currentTime + 0.3); // G4
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.4);
    osc2.stop(ctx.currentTime + 0.4);
  } catch (error) {
    console.warn("Audio Context blocked: ", error);
  }
}

export function playFailureSound(volumePercent: number) {
  try {
    const ctx = getAudioContext();
    const gainNode = ctx.createGain();
    const osc = ctx.createOscillator();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3);
    
    const vol = (volumePercent / 100) * 0.15;
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (error) {
    console.warn("Audio Context blocked", error);
  }
}

export function playTickSound(volumePercent: number) {
  try {
    const ctx = getAudioContext();
    const gainNode = ctx.createGain();
    const osc = ctx.createOscillator();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    
    const vol = (volumePercent / 100) * 0.05;
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (error) {
    console.warn("Audio Context blocked", error);
  }
}
