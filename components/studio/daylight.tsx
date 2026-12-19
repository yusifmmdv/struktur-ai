import { textureRoot } from "./quality";
import { useLoader } from "@react-three/fiber";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import * as T from "three";
import type { Design } from "@/lib/space";

class SkyLoader extends HDRLoader {
  override load(...args: Parameters<HDRLoader["load"]>) {
    const map = super.load(...args);
    map.mapping = T.EquirectangularReflectionMapping;
    return map;
  }
}
const vertexShader = `
 varying vec3 eyeRay;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   eyeRay=world.xyz-cameraPosition;
   gl_Position=projectionMatrix*viewMatrix*world;
 }
`;
const fragmentShader = `
 uniform sampler2D garden;
 uniform vec3 light;
 varying vec3 eyeRay;
 void main(){
  vec3 ray=normalize(eyeRay);
  vec2 uv=vec2(atan(ray.z,ray.x)*0.159154943+.5,asin(ray.y)*0.318309886+.5);
  vec3 view=texture2D(garden,uv).rgb;
  gl_FragColor=vec4(light*(view+vec3(.12,.13,.14)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
export function Garden({ room: { w, d, h, light } }: { room: Design }) {
  const map = useLoader(SkyLoader, textureRoot + "garden.hdr");
  const tint = [
    new T.Vector3(1.8, 1.7, 1.55),
    new T.Vector3(0.95, 0.5, 0.25),
    new T.Vector3(0.008, 0.015, 0.035),
  ][light];
  return (
    <>
      <primitive object={map} attach="environment" />
      <mesh position={[-w / 2 - 8, h / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[d * 0.69, h - 51]} />
        <shaderMaterial
          uniforms={{ garden: { value: map }, light: { value: tint } }}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
    </>
  );
}
