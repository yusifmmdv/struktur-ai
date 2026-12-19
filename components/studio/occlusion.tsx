import { compact } from "./quality";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import * as T from "three";

function createPipeline(gl: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, gl.capabilities.maxSamples),
    type: T.HalfFloatType,
  });
  const composer = new EffectComposer(gl, target);
  const ao = new GTAOPass(scene, camera);
  ao.updateGtaoMaterial({
    radius: 56,
    thickness: 16,
    distanceExponent: 1.6,
    distanceFallOff: 1,
    scale: 2.55,
    samples: 12,
  });
  ao.updatePdMaterial({ radius: 5, depthPhi: 3, normalPhi: 4, samples: 8 });
  ao.blendIntensity = 1;
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(ao);
  composer.addPass(output);
  return {
    composer,
    ao,
    dispose() {
      ao.dispose();
      ao.gtaoMaterial.dispose();
      ao.blendMaterial.dispose();
      output.dispose();
      composer.dispose();
    },
  };
}

// Keep the normal and occlusion buffers smaller than the main render target.
export function Occlusion() {
  const { gl, camera, scene, size, invalidate } = useThree();
  const pipeline = useRef<ReturnType<typeof createPipeline> | null>(null);
  useEffect(() => {
    if (!gl.extensions.has("EXT_color_buffer_float") || compact) return;
    const current = createPipeline(gl, scene, camera);
    pipeline.current = current;
    return () => {
      pipeline.current = null;
      current.dispose();
    };
  }, [gl, scene, camera]);
  useEffect(() => {
    const p = pipeline.current;
    if (!p) return;
    const { width, height } = size;
    const scale = Math.min(gl.getPixelRatio(), 1600 / width, 1100 / height);
    p.composer.setSize(Math.ceil(width * scale), Math.ceil(height * scale));
    p.ao.setSize(
      Math.ceil(width * scale * 0.7),
      Math.ceil(height * scale * 0.7),
    );
    invalidate();
  }, [size, gl, scene, camera, invalidate]);
  useFrame((_, dt) => {
    if (pipeline.current) pipeline.current.composer.render(dt);
    else gl.render(scene, camera);
  }, 1);
  return null;
}
