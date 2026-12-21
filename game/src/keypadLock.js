import { CABINET_KEYPAD_CODE, unlockIronCabinet } from "./puzzleChain.js";
import { setCellStatus, triggerFlash, triggerShake } from "./state.js";

export function enterKeypadDigit(state, digit, deps = {}) {
  if (state.cabinetOpen || state.keypadSolved) return false;
  const value = String(digit);
  if (!/^[0-9]$/.test(value) || state.keypadEntry.length >= 4) return false;
  state.keypadEntry += value;
  state.keypadErrorAt = -1;
  deps.audio?.playKeypadBeep?.(false);
  if (state.keypadEntry.length === 4) return submitKeypadCode(state, deps);
  setCellStatus(state, "The cabinet keypad reads " + state.keypadEntry.split("").join(" ") + ".");
  return false;
}

export function submitKeypadCode(state, deps = {}) {
  if (state.cabinetOpen || state.keypadSolved) return false;
  if (state.keypadEntry.length !== 4) {
    setCellStatus(state, "The cabinet latch wants four figures.");
    deps.audio?.playKeypadBeep?.(false);
    triggerShake(state, 1.2, deps.now ?? 0);
    return false;
  }
  return checkKeypadCode(state, state.keypadEntry, deps);
}

export function clearKeypadEntry(state, deps = {}) {
  if (state.cabinetOpen || state.keypadSolved) return false;
  state.keypadEntry = "";
  state.keypadErrorAt = -1;
  setCellStatus(state, "The cabinet keypad clears.");
  deps.audio?.playCellClick?.();
  return true;
}

export function backspaceKeypadEntry(state, deps = {}) {
  if (state.cabinetOpen || state.keypadSolved) return false;
  if (state.keypadEntry.length === 0) return false;
  state.keypadEntry = state.keypadEntry.slice(0, -1);
  state.keypadErrorAt = -1;
  deps.audio?.playCellClick?.();
  setCellStatus(state, state.keypadEntry ? "The cabinet keypad reads " + state.keypadEntry.split("").join(" ") + "." : "The cabinet keypad is empty.");
  return true;
}

export function checkKeypadCode(state, enteredCode, deps = {}) {
  if (enteredCode === CABINET_KEYPAD_CODE) {
    state.keypadEntry = enteredCode;
    state.keypadSolved = true;
    state.keypadErrorAt = -1;
    deps.audio?.playKeypadBeep?.(true);
    return unlockIronCabinet(state, deps);
  }
  const now = deps.now ?? 0;
  state.keypadEntry = "";
  state.keypadErrorAt = now;
  setCellStatus(state, "The latch refuses. The iron cabinet does not move.");
  deps.audio?.playWrongClunk?.();
  triggerFlash(state, 220, now);
  triggerShake(state, 2.6, now);
  return false;
}

export function renderKeypadPanel(state, elements) {
  if (!elements || !elements.keypadPanel) return;
  const display = state.keypadEntry.padEnd(4, "·").split("").join(" ");
  elements.keypadDisplay.textContent = display;
  const solved = state.keypadSolved || state.cabinetOpen;
  const errored = state.keypadErrorAt >= 0;
  elements.keypadPanel.classList.toggle("solved", solved);
  elements.keypadPanel.classList.toggle("error", errored && !solved);
  if (solved) {
    elements.keypadStatus.textContent = "LATCH RELEASED";
  } else if (errored) {
    elements.keypadStatus.textContent = "LATCH REFUSES";
  } else if (state.keypadEntry.length > 0) {
    elements.keypadStatus.textContent = "FOUR FIGURES · LOW TO HIGH";
  } else {
    elements.keypadStatus.textContent = "ENTER FOUR HEIGHTS";
  }
}

export function bindKeypadControls(elements, state, deps = {}) {
  if (!elements.keypadGrid) return;
  elements.keypadGrid.querySelectorAll(".keypad-key").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.add("pressed");
      window.setTimeout(() => button.classList.remove("pressed"), 95);
      const key = button.dataset.key;
      if (key === "clear") clearKeypadEntry(state, deps);
      else if (key === "enter") submitKeypadCode(state, deps);
      else enterKeypadDigit(state, key, deps);
      deps.syncUI?.();
    });
  });
}