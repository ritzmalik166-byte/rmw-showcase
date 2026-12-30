"use client";

import { useEffect, useRef } from "react";
import { easeStop, getStops, isNarrow, mixPlacement, type SceneName, type Stop } from "./model";

const BLADES = 12;

/** Fixed 3D aperture. Its twelve blades regroup into a new shape for each scene. */
export function ApertureModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    async function build(canvas: HTMLCanvasElement) {
      const [THREE, { RoomEnvironment }, { gsap }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("gsap"),
      ]);
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
      camera.position.z = 10;
      const worldHeight = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5));

      const pmrem = new THREE.PMREMGenerator(renderer);
      const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = environment.texture;
      const light = new THREE.DirectionalLight("#ffffff", 2.5);
      light.position.set(3, 5, 6);
      scene.add(light);

      // One curved blade, hinged at its origin and reaching along +x.
      const outline = new THREE.Shape();
      outline.moveTo(-0.12, 0);
      outline.quadraticCurveTo(0.1, -0.34, 0.62, -0.3);
      outline.quadraticCurveTo(1.02, -0.24, 1.22, 0.12);
      outline.quadraticCurveTo(0.8, 0.16, 0.5, 0.2);
      outline.quadraticCurveTo(0.1, 0.24, -0.12, 0);
      const geometry = new THREE.ExtrudeGeometry(outline, {
        depth: 0.025, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 20,
      });
      const metal = new THREE.MeshPhysicalMaterial({ metalness: 0.88, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
      const group = new THREE.Group();
      const blades = Array.from({ length: BLADES }, () => {
        const blade = new THREE.Mesh(geometry, metal);
        group.add(blade);
        return blade;
      });
      scene.add(group);

      const euler = new THREE.Euler();
      const make = () => ({ position: new THREE.Vector3(), rotation: new THREE.Quaternion() });
      const poseA = make();
      const poseB = make();

      function pose(stop: Stop, open: number, i: number, time: number, out: ReturnType<typeof make>) {
        const t = i / BLADES;
        const angle = t * Math.PI * 2;
        switch (stop.form) {
          case "iris":
            out.position.set(Math.cos(angle), Math.sin(angle), 0);
            euler.set(0.1, 0.1, angle + Math.PI * (0.98 - 0.42 * open), "ZYX");
            break;
          case "helix": {
            const twist = t * Math.PI * 3 + time * 0.25;
            out.position.set(Math.cos(twist) * 0.22, (t - 0.46) * 2.1, Math.sin(twist) * 0.22);
            euler.set(Math.PI / 2 + 0.35, 0, -twist, "YXZ");
            euler.set(-Math.PI / 2 + 0.3, -twist, 0, "YXZ");
            break;
          }
          case "turbine":
            out.position.set(Math.cos(angle) * 0.35, Math.sin(angle) * 0.35, 0);
            euler.set(0.95, 0, angle + time * 0.12, "ZXY");
            break;
          case "fan": {
            const spread = (t - 0.46) * 2.5 + Math.sin(time * 0.6) * 0.04;
            out.position.set(0, -0.55, i * 0.05 - 0.3);
            euler.set(0, 0, Math.PI / 2 + spread);
            break;
          }
          case "lotus": {
            const inner = i % 2;
            out.position.set(Math.cos(angle) * 0.12, Math.sin(angle) * 0.12, inner * 0.08);
            euler.set(0, -(inner ? 1 : 0.45) - Math.sin(time * 0.7) * 0.06, angle, "ZYX");
            break;
          }
          case "columns": {
            const rise = open * (0.25 + t * 1.1);
            out.position.set((t - 0.46) * 2, -1 + rise * 0.6, Math.sin(angle) * 0.25);
            euler.set(0, 0.9, Math.PI / 2);
            break;
          }
        }
        out.rotation.setFromEuler(euler);
      }

      let stops: { at: number; stop: Stop }[] = [];
      let width = 0;
      let height = 0;

      const measure = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        const narrow = isNarrow();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 1.75));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        stops = [...document.querySelectorAll<HTMLElement>("[data-scene]")].flatMap((section) => {
          const [from, to] = getStops(section.dataset.scene as SceneName, narrow);
          const box = section.getBoundingClientRect();
          const top = box.top + window.scrollY;
          return [{ at: top, stop: from }, { at: Math.max(top + 1, top + box.height - height), stop: to }];
        });
      };

      const pointer = { x: 0, y: 0 };
      const eased = { x: 0, y: 0 };
      const onPointer = (event: PointerEvent) => {
        pointer.x = event.clientX / width - 0.5;
        pointer.y = event.clientY / height - 0.5;
      };
      const colorA = new THREE.Color();
      const colorB = new THREE.Color();

      const frame = (time: number) => {
        if (document.hidden || stops.length < 2) return;
        const y = window.scrollY;
        let index = 0;
        while (index < stops.length - 2 && stops[index + 1].at <= y) index++;
        const a = stops[index];
        const b = stops[index + 1];
        const t = easeStop(Math.min(1, Math.max(0, (y - a.at) / (b.at - a.at))));
        const place = mixPlacement(a.stop, b.stop, t);

        eased.x += (pointer.x - eased.x) * 0.06;
        eased.y += (pointer.y - eased.y) * 0.06;
        const worldWidth = worldHeight * camera.aspect;
        group.position.set((place.x - 0.5) * worldWidth, (0.5 - place.y) * worldHeight, 0);
        group.scale.setScalar((place.size * Math.min(worldWidth, worldHeight)) / 2);
        group.rotation.set(place.turn[0] + eased.y * 0.35, place.turn[1] + eased.x * 0.35, -place.turn[2]);
        metal.color.copy(colorA.set(a.stop.color)).lerp(colorB.set(b.stop.color), t);

        blades.forEach((blade, i) => {
          pose(a.stop, a.stop.form === b.stop.form ? place.open : a.stop.open, i, time, poseA);
          pose(b.stop, a.stop.form === b.stop.form ? place.open : b.stop.open, i, time, poseB);
          // Blades leave one after another, so a change of shape reads as a wave.
          const lag = a.stop.form === b.stop.form ? t : easeStop(Math.min(1, Math.max(0, t * 1.5 - (i / BLADES) * 0.5)));
          blade.position.lerpVectors(poseA.position, poseB.position, lag);
          blade.quaternion.slerpQuaternions(poseA.rotation, poseB.rotation, lag);
        });
        renderer.render(scene, camera);
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      window.addEventListener("resize", measure);
      window.addEventListener("pointermove", onPointer, { passive: true });
      gsap.ticker.add(frame);

      cleanup = () => {
        gsap.ticker.remove(frame);
        observer.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("pointermove", onPointer);
        geometry.dispose();
        metal.dispose();
        environment.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    }

    // The page works without the model, for example when WebGL is switched off.
    build(canvas).catch((error) => console.warn("3D model unavailable:", error));

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] h-[100lvh] w-full" />;
}
