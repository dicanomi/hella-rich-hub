import {createTransform as createResonator} from './transform.js';
import {createSpaceEffect} from './space.js';
// Dedicated mic-only effects keep creature/ambience tails out of voice recordings.
export function createMicMix(context,impulse,effects,tempo){
 const input=context.createGain(),dry=context.createGain(),send=context.createGain(),mix=context.createGain(),recordGain=context.createGain(),recordSource=context.createDynamicsCompressor(),reverb=context.createConvolver();
 reverb.buffer=impulse;const fx=createSpaceEffect(context,reverb,effects,tempo);
 dry.gain.value=.85;send.gain.value=.78;
 input.connect(dry);dry.connect(mix);input.connect(send);send.connect(fx.input);fx.output.connect(mix);
 const recordMix=context.createGain(),extra=context.createGain(),recordResonator=createResonator(context);extra.gain.value=0;mix.connect(recordMix);extra.connect(recordMix);recordMix.connect(recordResonator.input);recordResonator.output.connect(recordGain);recordGain.connect(recordSource);
 recordSource.threshold.value=-16;recordSource.knee.value=15;recordSource.ratio.value=5;recordSource.attack.value=.008;recordSource.release.value=.22;
 return {input,monitor:mix,recordSource,addRecordingSource(source){source.connect(extra)},setExtraRecordingEnabled(on){extra.gain.value=on?1:0},updateResonator(settings){recordResonator.update(settings)},clearResonator(){recordResonator.clear()},stop(){recordResonator.stop()},update(next,bpm,volume,muted){fx.update(next,bpm);recordGain.gain.setTargetAtTime(muted?0:volume,context.currentTime,.045)},setImpulse(buffer){if(reverb.buffer!==buffer)reverb.buffer=buffer}};
}
