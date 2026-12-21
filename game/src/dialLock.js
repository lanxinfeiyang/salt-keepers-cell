import { DOOR_DIAL_SOLUTION, settleDoorDialMechanism } from "./puzzleChain.js";

export function setDialCombination(state, values, deps = {}) {
  if (!Array.isArray(values) || values.length !== 3 || state.doorOpen) return false;
  const normalized = values.map((value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return NaN;
    return ((Math.trunc(numeric) % 10) + 10) % 10;
  });
  if (normalized.some((value) => Number.isNaN(value))) return false;
  const changedIndex = normalized.findIndex((value, index) => value !== state.dials[index]);
  if (changedIndex === -1) {
    settleDoorDialMechanism(state, deps, -1);
    return state.dialsSolved;
  }
  state.dials = normalized;
  state.dialRotations = normalized.map((value) => -36 * value);
  return settleDoorDialMechanism(state, deps, changedIndex);
}

export function rotateDialByDetent(state, dialIndex, delta, deps = {}) {
  if (state.doorOpen || dialIndex < 0 || dialIndex > 2 || !Number.isInteger(delta) || delta === 0) return false;
  if (!Array.isArray(state.dialRotations) || state.dialRotations.length !== 3) {
    state.dialRotations = state.dials.map((value) => -36 * value);
  }
  const direction = delta > 0 ? 1 : -1;
  const count = Math.abs(delta);
  for (let step = 0; step < count; step++) {
    const next = [...state.dials];
    next[dialIndex] = (next[dialIndex] + direction + 10) % 10;
    state.dialRotations[dialIndex] -= direction * 36;
    state.dials = next;
    deps.audio?.playDialRatchet?.(direction);
    settleDoorDialMechanism(state, deps, dialIndex);
  }
  return checkDialCombination(state.dials);
}

export function checkDialCombination(dials) {
  if (!Array.isArray(dials) || dials.length !== DOOR_DIAL_SOLUTION.length) return false;
  for (let i = 0; i < DOOR_DIAL_SOLUTION.length; i++) {
    if (dials[i] !== DOOR_DIAL_SOLUTION[i]) return false;
  }
  return true;
}

export function getDialAngleForValue(value) {
  return (-((Number(value) || 0) % 10) * 36) + "deg";
}

export function renderDialPanel(state, elements) {
  if (!elements || !elements.dialPanel) return;
  const names = ["one", "two", "three"];
  state.dials.forEach((value, index) => {
    const wheel = elements.dialWheels?.[index];
    if (!wheel) return;
    const digit = wheel.querySelector(".dial-digit");
    if (digit) digit.textContent = String(value);
    const rotation = Array.isArray(state.dialRotations) ? state.dialRotations[index] : NaN;
    wheel.style.setProperty("--rotation", (Number.isFinite(rotation) ? rotation : -36 * value) + "deg");
    wheel.setAttribute("aria-label", "Dial " + names[index] + " showing " + value + ". Drag or use arrow keys to turn.");
  });
  const solved = state.dialsSolved || state.doorOpen;
  elements.dialPanel.classList.toggle("solved", solved);
  if (elements.dialStatus) {
    elements.dialStatus.textContent = state.doorOpen
      ? "THE WAY IS OPEN"
      : state.dialsSolved
        ? "THE DIALS SETTLE"
        : "THE BOLT HOLDS FAST";
  }
}

export function bindDialControls(elements, state, deps = {}) {
  if (!elements || !elements.dialWheels) return;
  let activeDrag = null;

  const finishDrag = (event) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const { wheel, index, moved } = activeDrag;
    const releasedOnWheel = wheel.contains(event.target);
    activeDrag = null;
    document.body.style.cursor = "";
    wheel.classList.remove("dragging");
    try {
      wheel.releasePointerCapture(event.pointerId);
    } catch {}
    if (event.type === "pointerup" && !moved && releasedOnWheel) {
      rotateDialByDetent(state, index, 1, deps);
      pulseDialWheel(wheel);
      deps.syncUI?.();
    }
  };

  window.addEventListener("pointermove", (event) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const { wheel, index, startX, startY, cssScale } = activeDrag;
    const rawX = event.clientX - startX;
    const rawY = event.clientY - startY;
    if (!activeDrag.axis && Math.hypot(rawX, rawY) >= 4) {
      activeDrag.axis = Math.abs(rawX) >= Math.abs(rawY) ? "x" : "y";
    }
    if (!activeDrag.axis) return;
    activeDrag.moved = true;
    const offset = activeDrag.axis === "y" ? -rawY : rawX;
    const steps = Math.trunc(offset / (18 * cssScale));
    const delta = steps - activeDrag.steps;
    if (delta === 0) return;
    activeDrag.steps = steps;
    rotateDialByDetent(state, index, delta, deps);
    pulseDialWheel(wheel);
    deps.syncUI?.();
  });
  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);

  elements.dialWheels.forEach((wheel, index) => {
    wheel.addEventListener("pointerdown", (event) => {
      if (state.doorOpen || event.button !== 0) return;
      event.preventDefault();
      wheel.focus({ preventScroll: true });
      const rect = wheel.getBoundingClientRect();
      const cssScale = Math.max(0.1, rect.width / Math.max(1, wheel.offsetWidth || 54));
      activeDrag = { wheel, index, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, cssScale, axis: null, steps: 0, moved: false };
      document.body.style.cursor = "grabbing";
      wheel.classList.add("dragging");
      try {
        wheel.setPointerCapture(event.pointerId);
      } catch {}
    });

    wheel.addEventListener("click", (event) => {
      if (event.detail !== 0 || state.doorOpen) return;
      rotateDialByDetent(state, index, 1, deps);
      pulseDialWheel(wheel);
      deps.syncUI?.();
    });

    wheel.addEventListener("keydown", (event) => {
      let delta = 0;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = 1;
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -1;
      if (delta === 0) return;
      event.preventDefault();
      rotateDialByDetent(state, index, delta, deps);
      pulseDialWheel(wheel);
      deps.syncUI?.();
    });

    wheel.addEventListener("wheel", (event) => {
      if (state.doorOpen) return;
      event.preventDefault();
      const delta = event.deltaY > 0 || event.deltaX > 0 ? 1 : -1;
      rotateDialByDetent(state, index, delta, deps);
      pulseDialWheel(wheel);
      deps.syncUI?.();
    }, { passive: false });
  });
}

function pulseDialWheel(wheel) {
  if (!wheel || typeof wheel.animate !== "function") return;
  wheel.animate(
    [
      { transform: "scale(0.972)" },
      { transform: "scale(1.018)", offset: 0.55 },
      { transform: "scale(1)" }
    ],
    { duration: 170, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)" }
  );
}
