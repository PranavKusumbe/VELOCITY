import { paints } from "./colors";
import { Canvas, useFrame, createPortal, useThree } from "@react-three/fiber";
import { Environment, Lightformer, AdaptiveDpr, Html } from "@react-three/drei";
import * as T from "three";
import { useMemo, useRef, useEffect } from "react";
import { model } from "./model";
import type { Options } from "./ui";
type Props = Options & { reduced: boolean };
function Streams({
  speed,
  wing,
  reduced,
}: {
  speed: number;
  wing: number;
  reduced: boolean;
}) {
  const lines = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const z = (i - 6) * 0.22,
          h = 0.13 + Math.abs(z) * 0.08;
        return new T.CatmullRomCurve3(
          [
            [-4, h + 0.21],
            [-2.6, 0.52 + h],
            [-1.3, 1.02 + h],
            [0, 1.26 + h],
            [1.5, 1.05 + h],
            [2.4, 0.96 + h + wing * 0.32],
            [4, 0.62 + h + wing * 0.65],
          ].map(
            ([x, y]) =>
              new T.Vector3(x, y - Math.max(0, Math.abs(z) - 0.7) * 0.7, z),
          ),
        );
      }),
    [wing],
  );
  const dots = useRef<T.InstancedMesh>(null),
    clock = useRef(0);
  const dummy = useMemo(() => new T.Object3D(), []);
  useFrame((_, dt) => {
    if (!dots.current) return;
    clock.current += reduced ? 0 : (dt * speed) / 340;
    lines.forEach((line, i) => {
      for (let j = 0; j < 9; j++) {
        dummy.position.copy(
          line.getPointAt((clock.current + (j + i * 0.35) / 9) % 1),
        );
        dummy.updateMatrix();
        dots.current!.setMatrixAt(i * 9 + j, dummy.matrix);
      }
    });
    dots.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      {lines.map((l, i) => (
        <mesh key={i}>
          <tubeGeometry args={[l, 54, 0.006, 4]} />
          <meshBasicMaterial
            transparent
            opacity={0.14 + speed / 700}
            color="#baff44"
          />
        </mesh>
      ))}
      <instancedMesh ref={dots} args={[undefined, undefined, 117]}>
        <sphereGeometry args={[0.018, 5, 4]} />
        <meshBasicMaterial color="#deff71" />
      </instancedMesh>
    </group>
  );
}
function Vehicle({
  progress,
  angle = 0.66,
  zoom = 1,
  paint = 0,
  rim = 0,
  studio = 0,
  part = -1,
  explode,
  orbit,
  wing = 0,
  air = 0,
  battery,
  select,
  reduced,
}: Props) {
  const pack = battery !== undefined;
  const {
    root,
    parts,
    paint: finish,
    wing: blade,
  } = useMemo(() => model(rim, pack), [rim, pack]);
  const pivot = useRef<T.Group>(null),
    light = useRef<T.DirectionalLight>(null);
  const color = useMemo(() => new T.Color(paints[paint]), [paint]);
  const focus = battery ?? part;
  useEffect(() => {
    const materials = new Set<T.Material>();
    root.traverse((o) => {
      if (o instanceof T.Mesh) materials.add(o.material);
    });
    return () => {
      root.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
    };
  }, [root]);
  useEffect(() => {
    parts.forEach((group, i) =>
      group.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (!o.userData.unique) {
            o.material = o.material.clone();
            o.userData.unique = true;
            o.userData.glow = o.material.emissive.clone();
          }
          const dim = focus !== -1 && i !== focus,
            m = o.material;
          m.transparent = dim;
          m.opacity = dim ? (pack ? 0.35 : 0.13) : 1;
          m.depthWrite = !dim;
          m.emissive.copy(o.userData.glow);
          if (i === focus) m.emissive.add(new T.Color("#384500"));
          if (o.userData.painted === undefined)
            o.userData.painted =
              m.color.equals(finish.color) && m.metalness === 0.76;
        }
      }),
    );
  }, [parts, focus, pack, finish]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(
    () => progress?.on("change", () => invalidate()),
    [progress, invalidate],
  );
  useEffect(
    () => invalidate(),
    [paint, wing, focus, zoom, angle, studio, invalidate, parts],
  );
  const fresh = useRef(true);
  const point = new T.Vector3();
  useFrame(({ camera, size, invalidate }, dt) => {
    const progressValue = progress?.get() || 0,
      t = reduced || fresh.current ? 1 : 1 - Math.exp(-Math.min(dt, 0.08) * 9);
    fresh.current = false;
    const spread = explode ? Math.min(1, progressValue * 1.15) : 0;
    const a = orbit
      ? reduced
        ? Math.floor(progressValue * 3) * 1.55 + 0.5
        : 0.53 + progressValue * 6.28
      : angle;
    const g = pivot.current!;
    g.rotation.y +=
      (((a - g.rotation.y + Math.PI * 101) % (2 * Math.PI)) - Math.PI) * t;
    g.position.y = T.MathUtils.lerp(
      g.position.y,
      pack ? -1.02 : orbit ? -1.05 : -0.59,
      t,
    );
    parts.forEach((group, i) => {
      const y = pack
        ? i * 0.48 + (focus === i ? 0.22 : 0)
        : spread * [1.35, 0.42, -1.1, -0.48, 0.16, 0][i];
      if (Math.abs(y - group.position.y) > 0.002) invalidate();
      group.position.y = T.MathUtils.lerp(group.position.y, y, t);
      if (i === 5)
        group.children.forEach(
          (w) =>
            (w.position.z = Math.sign(w.position.z) * (0.927 + spread * 0.84)),
        );
    });
    root.traverse((o) => {
      if (o instanceof T.Mesh && o.userData.painted) {
        const c = o.material.color.lerp(color, t);
        if (
          Math.abs(c.r - color.r) +
            Math.abs(c.g - color.g) +
            Math.abs(c.b - color.b) >
          0.002
        )
          invalidate();
      }
    });
    blade.position.y = T.MathUtils.lerp(blade.position.y, wing * 0.27, t);
    if (
      (Math.abs(a - g.rotation.y) > 0.001 &&
        Math.abs(Math.sin((a - g.rotation.y) / 2)) > 0.001) ||
      Math.abs(g.position.y - (pack ? -1.02 : orbit ? -1.05 : -0.59)) > 0.001 ||
      Math.abs(blade.position.y - wing * 0.27) > 0.001
    )
      invalidate();
    const aspect = size.width / size.height,
      dist =
        Math.max(
          pack ? 7.5 : explode ? 8.6 : 6.1,
          (explode ? 10.6 : 9.3) / aspect,
        ) / zoom;
    const tilt = pack
      ? 0.43
      : explode
        ? 0.32
        : orbit
          ? 0.13 + 0.18 * Math.sin(progressValue * Math.PI) ** 2
          : 0.17;
    const target =
      focus < 0 ? 0 : parts[focus].position.y * 0.54 - (pack ? 0.55 : 0);
    const d = dist * (focus >= 0 && !pack ? 0.89 : 1);
    if (
      Math.abs(camera.position.z - d) > 0.005 ||
      Math.abs(camera.position.y - d * tilt - target) > 0.005
    )
      invalidate();
    camera.position.lerp(point.set(0, d * tilt + target, d), t);
    camera.lookAt(0, target, 0);
    light.current!.intensity =
      (studio === 1 ? 3 : studio === 2 ? 0.9 : 1.65) +
      (orbit ? Math.sin(progressValue * 12) * 0.75 : 0);
  });
  return (
    <>
      <ambientLight intensity={studio === 1 ? 1.6 : 0.45} />
      <directionalLight ref={light} position={[-3, 6, 3]} />
      <directionalLight
        position={[3, 2, -4]}
        intensity={3}
        color={studio === 2 ? "#8185ff" : "#d5dfff"}
      />
      <Environment
        resolution={128}
        frames={1}
        key={studio}
        environmentIntensity={[1.1, 2.2, 0.82][studio]}
      >
        <color
          attach="background"
          args={[["#282828", "#bbbbbb", "#121632"][studio]]}
        />
        {[-1, 1].map((i) => (
          <group key={i}>
            <Lightformer
              position={[0, 4, 3 * i]}
              rotation-x={Math.PI / 2}
              scale={[12, 1.5, 1]}
              intensity={5}
            />
            <Lightformer
              position={[0, 1, 5 * i]}
              scale={[13, 0.53, 1]}
              intensity={4}
              color={studio === 2 ? "#696bff" : "#fff"}
            />
            <Lightformer
              position={[5 * i, 2, 0]}
              rotation-y={Math.PI / 2}
              scale={[7, 2, 1]}
              intensity={3}
            />
          </group>
        ))}
      </Environment>
      <group ref={pivot} rotation-y={angle} position-y={-0.6}>
        <primitive
          object={root}
          onClick={(e: { object: T.Object3D; stopPropagation: () => void }) => {
            if (!select) return;
            e.stopPropagation();
            let o = e.object;
            while (o.parent && o.parent !== root) o = o.parent;
            const i = parts.indexOf(o as T.Group);
            if (i >= 0) select(i);
          }}
        />
        {air > 0 && <Streams speed={air} wing={wing} reduced={reduced} />}
        {focus >= 0 &&
          createPortal(
            <Html
              position={
                pack
                  ? [1.2, 0.19, 0.2]
                  : ([
                      [0, 1.15, 0],
                      [0, 0.7, 0],
                      [0, 0.2, 0],
                      [1.5, 0.43, 0.4],
                      [-1.5, 0.5, 0.8],
                      [1.5, 0.46, 1.5],
                    ][focus] as [number, number, number])
              }
              zIndexRange={[4, 1]}
              style={{ pointerEvents: "none" }}
            >
              <span className="leader">0{focus + 1}</span>
            </Html>,
            parts[focus],
          )}
      </group>
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop={props.air && !props.reduced ? "always" : "demand"}
      camera={{ position: [0, 2, 9], fov: 36, near: 0.1, far: 60 }}
      dpr={[1, innerWidth < 760 ? 1 : 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <AdaptiveDpr />
      <Vehicle {...props} />
    </Canvas>
  );
}
