import { gsap } from "gsap";
import { getMenuStop, type Form, type Stop } from "./model";

const resting: Stop = { form: "iris", x: 0.5, y: 0.5, size: 0.5, turn: [0, 0, 0], open: 1, color: "#4f86ff" };

/** Read by the 3D model each frame. `amount` blends from the page's shape to the menu's. */
export const menuModel = { amount: 0, shift: 1, from: resting, to: resting };

export function openMenuModel() {
  menuModel.from = menuModel.to = getMenuStop("iris");
  menuModel.shift = 1;
  gsap.to(menuModel, { amount: 1, duration: 1.1, ease: "power3.inOut", overwrite: true });
}

export function closeMenuModel() {
  gsap.to(menuModel, { amount: 0, duration: 0.55, ease: "power2.out", overwrite: true });
}

export function showMenuForm(form: Form) {
  if (menuModel.to.form === form) return;
  menuModel.from = menuModel.to;
  menuModel.to = getMenuStop(form);
  menuModel.shift = 0;
  gsap.to(menuModel, { shift: 1, duration: 0.85, ease: "power2.inOut" });
}
