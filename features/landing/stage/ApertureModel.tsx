"use client";

import { useEffect, useRef } from "react";
import { modelReady } from "../motion/loading";
import { createLeafGeometry, letterCentre } from "./leafGeometry";
import { menuModel } from "./menuModel";
import { createStudioLight, fetchStudioLight } from "./studioLight";
import { easeStop, getStops, isNarrow, mixPlacement, type SceneName, type Stop } from "./model";

const BLADES = 12;
/** The "o" of the logo, and the spare leaf that doubles it. */
const WHEEL = [5, 11];
/** Final colours: "RMW" is pale ice, "Showcase" is sky blue. */
const LETTER_COLORS = ["#bcd2ff", "#2563ff"];
/** The logo's height as a share of its width, with room for the turning "o" and the tilt. */
const LOGO_HEIGHT = 0.125;
/** How quickly the menu shape follows the pointed link, per second. The last blade trails the first. */
const MENU_PACE = { place: 5, firstBlade: 6.5, lastBlade: 4.5 };

/** Fixed 3D aperture. Its twelve blades regroup in each scene, then become the logo in the footer. */
export function ApertureModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    async function build(canvas: HTMLCanvasElement) {
      const [THREE, { gsap }, light] = await Promise.all([
        import("three"),
        import("gsap"),
        fetchStudioLight(),
      ]);
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
      camera.position.z = 10;
      const worldHeight = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5));

      const environment = createStudioLight(THREE, light);
      scene.environment = environment;
      const sun = new THREE.DirectionalLight("#ffffff", 2.5);
      sun.position.set(3, 5, 6);
      scene.add(sun);

      // One curved blade, hinged at its origin and reaching along +x.
      const outline = new THREE.Shape();
      outline.moveTo(-0.12, 0);
      outline.quadraticCurveTo(0.1, -0.34, 0.62, -0.3);
      outline.quadraticCurveTo(1.02, -0.24, 1.22, 0.12);
      outline.quadraticCurveTo(0.8, 0.16, 0.5, 0.2);
      outline.quadraticCurveTo(0.1, 0.24, -0.12, 0);
      const leafOutline = outline.getSpacedPoints(96).slice(0, -1).map(({ x, y }): [number, number] => [x, y]);
      const group = new THREE.Group();
      const blades = Array.from({ length: BLADES }, (_, i) => {
        const metal = new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
        // Leaves reuse their letter's triangles, and some of those fold over. Every normal already
        // points outwards, so skip the usual flip for back faces, which would show as grey slivers.
        metal.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <normal_fragment_begin>",
            THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"),
          );
        };
        const blade = new THREE.Mesh(createLeafGeometry(THREE, leafOutline, i), metal);
        const [x, y] = letterCentre(i);
        group.add(blade);
        return { blade, metal, letterX: x, letterY: y, letterColor: new THREE.Color(LETTER_COLORS[i < 3 ? 0 : 1]) };
      });
      scene.add(group);

      const euler = new THREE.Euler();
      const make = () => ({ position: new THREE.Vector3(), rotation: new THREE.Quaternion() });
      const poseA = make();
      const poseB = make();
      const menuPose = make();
      // The menu shape is eased twice, so it starts and stops softly even when the target
      // changes halfway through a move.
      const menuBlades = blades.map(() => ({ lead: { ...make(), letter: 0 }, shown: { ...make(), letter: 0 } }));
      let menuPlace = { lead: mixPlacement(menuModel.to, menuModel.to, 0), shown: mixPlacement(menuModel.to, menuModel.to, 0) };
      let menuShown = false;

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
          case "logo":
            out.position.set(blades[i].letterX, blades[i].letterY, i === BLADES - 1 ? -0.01 : 0);
            euler.set(0, 0, 0);
            break;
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
          const sceneStops = getStops(section.dataset.scene as SceneName, narrow);
          const box = section.getBoundingClientRect();
          const top = box.top + window.scrollY;
          // The logo fills the space the footer leaves for it, so it never covers the text.
          const slot = section.querySelector<HTMLElement>("[data-logo-slot]");
          if (slot) {
            const viewHeight = canvas.clientHeight || height;
            const stretch = viewHeight / height;
            for (const stop of sceneStops) {
              if (stop.form !== "logo") continue;
              stop.y = (slot.offsetTop + slot.offsetHeight / 2) / viewHeight;
              const fit = slot.offsetHeight / (LOGO_HEIGHT * stretch * Math.min(width, height));
              stop.size = Math.max(0.01, Math.min(stop.size, fit));
            }
          }
          return sceneStops.map((stop, i) => ({
            at: top + Math.max(1, box.height - height) * (stop.at ?? i / (sceneStops.length - 1)),
            stop,
          }));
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

      let last = 0;
      let wheel = 0;

      const frame = (time: number) => {
        const step = Math.min(0.1, time - last);
        wheel += step * 1.5;
        // A half-formed "o" would jump if the angle restarted, so wait until it is whole or gone.
        const wheelLetter = blades[WHEEL[0]].blade.morphTargetInfluences![0];
        if (wheel > Math.PI * 2 && (wheelLetter < 0.001 || wheelLetter > 0.999)) wheel %= Math.PI * 2;
        last = time;
        if (document.hidden || stops.length < 2) return;
        const y = window.scrollY;
        let index = 0;
        while (index < stops.length - 2 && stops[index + 1].at <= y) index++;
        const a = stops[index];
        const b = stops[index + 1];
        const t = easeStop(Math.min(1, Math.max(0, (y - a.at) / (b.at - a.at))));
        const menu = menuModel.amount;
        const scrolled = mixPlacement(a.stop, b.stop, t);
        const settle = !menuShown;
        menuShown = menu > 0;
        if (menu) {
          const ease = settle ? 1 : 1 - Math.exp(-MENU_PACE.place * step);
          const lead = mixPlacement(menuPlace.lead, menuModel.to, ease);
          menuPlace = { lead, shown: mixPlacement(menuPlace.shown, lead, ease) };
        }
        const place = menu ? mixPlacement(scrolled, menuPlace.shown, menu) : scrolled;
        // Lift the model above the open menu, then drop it back behind the page content.
        canvas.style.zIndex = menu ? "45" : "";

        eased.x += (pointer.x - eased.x) * 0.06;
        eased.y += (pointer.y - eased.y) * 0.06;
        const worldWidth = worldHeight * camera.aspect;
        group.position.set((place.x - 0.5) * worldWidth, (0.5 - place.y) * worldHeight, 0);
        group.scale.setScalar((place.size * Math.min(worldWidth, worldHeight)) / 2);
        const tilt = b.stop.form === "logo" ? 0.35 - t * 0.2 : 0.35;
        group.rotation.set(place.turn[0] + eased.y * tilt, place.turn[1] + eased.x * tilt, -place.turn[2]);
        colorA.set(a.stop.color).lerp(colorB.set(b.stop.color), t);
        if (menu) colorA.lerp(colorB.set(menuModel.to.color), menu);

        blades.forEach(({ blade, metal, letterColor }, i) => {
          pose(a.stop, a.stop.form === b.stop.form ? scrolled.open : a.stop.open, i, time, poseA);
          pose(b.stop, a.stop.form === b.stop.form ? scrolled.open : b.stop.open, i, time, poseB);
          // Blades leave one after another, so a change of shape reads as a wave.
          const lag = a.stop.form === b.stop.form ? t : easeStop(Math.min(1, Math.max(0, t * 1.5 - (i / BLADES) * 0.5)));
          blade.position.lerpVectors(poseA.position, poseB.position, lag);
          blade.quaternion.slerpQuaternions(poseA.rotation, poseB.rotation, lag);

          let letter = b.stop.form === "logo" ? (a.stop.form === "logo" ? 1 : lag) : 0;
          if (menu) {
            const { lead, shown } = menuBlades[i];
            const pace = MENU_PACE.firstBlade + (MENU_PACE.lastBlade - MENU_PACE.firstBlade) * (i / (BLADES - 1));
            const ease = settle ? 1 : 1 - Math.exp(-pace * step);
            pose(menuModel.to, menuModel.to.open, i, time, menuPose);
            lead.position.lerp(menuPose.position, ease);
            lead.rotation.slerp(menuPose.rotation, ease);
            lead.letter += ((menuModel.to.form === "logo" ? 1 : 0) - lead.letter) * ease;
            shown.position.lerp(lead.position, ease);
            shown.rotation.slerp(lead.rotation, ease);
            shown.letter += (lead.letter - shown.letter) * ease;
            blade.position.lerp(shown.position, menu);
            blade.quaternion.slerp(shown.rotation, menu);
            letter += (shown.letter - letter) * menu;
          }
          blade.morphTargetInfluences![0] = letter;
          if (letter > 0 && letter < 1) {
            // Swing towards the viewer with one full flip on the way to its place in the word.
            blade.position.z += Math.sin(letter * Math.PI) * 0.7;
            blade.rotateY(letter * Math.PI * 2);
          }
          if (letter > 0 && WHEEL.includes(i)) blade.rotateZ(-wheel * letter);
          metal.color.copy(colorA).lerp(letterColor, letter);
          // Less mirror-like as letters, so the word stays readable from every angle.
          metal.metalness = 0.82 - letter * 0.52;
          metal.roughness = 0.24 + letter * 0.1;
        });
        renderer.render(scene, camera);
      };

      // Compile in the background; drawing straight away would stop the page until it is done.
      await renderer.compileAsync(scene, camera);
      if (disposed) {
        renderer.dispose();
        return;
      }

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      const logoSlot = document.querySelector("[data-logo-slot]");
      if (logoSlot) observer.observe(logoSlot);
      window.addEventListener("resize", measure);
      window.addEventListener("pointermove", onPointer, { passive: true });
      gsap.ticker.add(frame);
      modelReady.done();

      cleanup = () => {
        gsap.ticker.remove(frame);
        observer.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("pointermove", onPointer);
        for (const { blade, metal } of blades) {
          blade.geometry.dispose();
          metal.dispose();
        }
        environment.dispose();
        renderer.dispose();
      };
    }

    // The page works without the model, for example when WebGL is switched off.
    build(canvas).catch((error) => {
      console.warn("3D model unavailable:", error);
      modelReady.done();
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] h-[100lvh] w-full" />;
}
