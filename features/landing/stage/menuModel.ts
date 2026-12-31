import { gsap } from "gsap";
import { getMenuStop, type Form, type Stop } from "./model";

const resting: Stop = { form: "iris", x: 0.5, y: 0.5, size: 0.5, turn: [0, 0, 0], open: 1, color: "#4f86ff" };

/**
 * Read by the 3D model each frame. `amount` blends from the page's shape to the menu's. The model
 * eases towards `to` from wherever its blades are, so `to` may change at any moment.
 */
export const menuModel = { amount: 0, to: resting };

export function openMenuModel() {
  menuModel.to = getMenuStop("iris");
  gsap.to(menuModel, { amount: 1, duration: 1.1, ease: "power3.inOut", overwrite: true });
}

export function closeMenuModel() {
  gsap.to(menuModel, { amount: 0, duration: 0.55, ease: "power2.out", overwrite: true });
}

export function showMenuForm(form: Form) {
  if (menuModel.to.form !== form) menuModel.to = getMenuStop(form);
}
