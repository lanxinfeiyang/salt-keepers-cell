import { addInventoryItem, resolveUseOnTarget } from "./inventory.js";
import { slideLedgerCaseAside } from "./ledgerCard.js";
import { recordProgress, setCellStatus, triggerFlash, triggerShake } from "./state.js";

export function solveTideChain(state, targetId, deps = {}) {
  const now = deps.now ?? 0;
  const audio = deps.audio;
  if (!state || !targetId) return false;

  const action = resolveUseOnTarget(state, targetId);
  if (action) {
    if (action.kind === "token-on-ledger-slot") return unlockLedgerCase(state, deps);
    if (action.kind === "key-on-door") return unlockBarredDoor(state, deps);
    if (action.kind === "inspect") {
      setCellStatus(state, action.line);
      audio?.playCellClick?.();
      return false;
    }
    if (action.kind === "reject") {
      setCellStatus(state, action.line);
      audio?.playWrongClunk?.();
      triggerShake(state, 1.6, now);
      return false;
    }
  }

  if (targetId === "looseBrick") {
    if (!state.tokenFound) return collectTideTokenFromBrick(state, deps);
    setCellStatus(state, "The hollow behind the brick is empty now.");
    audio?.playCellClick?.();
    return false;
  }

  if (targetId === "ledgerSlot" || targetId === "ledgerFrame") {
    if (state.ledgerCaseOpen) {
      setCellStatus(state, state.cardOwned ? "The ledger card is in your hand. Click it in the inventory bar to read it." : "The ledger case stands open, its recess empty.");
    } else if (state.tokenFound && targetId === "ledgerSlot") {
      setCellStatus(state, "Select the brass tide-token in hand, then press it into the coin slot.");
    } else if (state.tokenFound) {
      setCellStatus(state, "A small brass coin slot waits in the ledger frame's lower rail.");
    } else {
      setCellStatus(state, "The ledger case is latched. A narrow coin slot is cut into its lower frame.");
    }
    audio?.playCellClick?.();
    return false;
  }

  if (targetId === "cabinetKey") {
    if (!state.keyFound && state.cabinetSlide > 0.15) return collectIronKeyFromCabinet(state, deps);
    setCellStatus(state, state.keyFound ? "The hook inside the cabinet is empty." : "Darkness fills the cabinet's narrow gap.");
    audio?.playCellClick?.();
    return false;
  }

  if (targetId === "doorKeyhole" || targetId === "barredDoor") {
    if (state.doorOpen) {
      setCellStatus(state, "Tide-light spills through the open doorway.");
    } else if (!state.dialsSolved) {
      setCellStatus(state, state.keyFound ? "The iron key bites, but three brass dials still bar the bolt." : "Three brass dials hold the bolt. The keyhole beneath them is cold.");
    } else if (state.keyFound) {
      setCellStatus(state, "The dials have settled. Select the iron key and fit it to the keyhole.");
    } else {
      setCellStatus(state, "A faint draught slips past the brass. The bolt still wants its iron key.");
    }
    audio?.playCellClick?.();
    return false;
  }

  if (targetId === "cabinetDoor") {
    setCellStatus(state, state.cabinetOpen ? "The cabinet hangs open. Its key hook shows in the gap." : "Rusted iron with a four-figure latch. The keypad waits on its face.");
    audio?.playCellClick?.();
    return false;
  }

  return inspectCellarDetail(state, targetId, deps);
}

export function collectTideTokenFromBrick(state, deps = {}) {
  if (state.tokenFound) return false;
  const now = deps.now ?? 0;
  state.tokenFound = true;
  state.brickPried = true;
  addInventoryItem(state, "tide-token");
  setCellStatus(state, "The loose brick gives. A brass tide-token rolls out of the hollow into your palm.");
  recordProgress(state, now);
  deps.audio?.playPickupClink?.();
  triggerShake(state, 2.2, now);
  return true;
}

export function unlockLedgerCase(state, deps = {}) {
  if (state.ledgerCaseOpen) return false;
  if (!state.tokenFound) {
    setCellStatus(state, "The brass slot waits for a token you have not yet found.");
    deps.audio?.playCellClick?.();
    return false;
  }
  const now = deps.now ?? 0;
  slideLedgerCaseAside(state);
  state.selectedItem = null;
  setCellStatus(state, "The brass token turns the hidden latch. The case slides aside; a ledger card is now in your hand.");
  recordProgress(state, now);
  deps.audio?.playLedgerSlide?.();
  triggerShake(state, 2.1, now);
  return true;
}

export function unlockIronCabinet(state, deps = {}) {
  if (state.cabinetOpen) return false;
  const now = deps.now ?? 0;
  state.cabinetOpen = true;
  state.keypadSolved = true;
  setCellStatus(state, "The latch releases with a heavy clunk. The iron cabinet swings ajar.");
  recordProgress(state, now);
  deps.audio?.playHeavyClunk?.();
  triggerShake(state, 3.6, now);
  return true;
}

export function collectIronKeyFromCabinet(state, deps = {}) {
  if (state.keyFound) return false;
  if (!state.cabinetOpen && state.cabinetSlide <= 0.15) {
    setCellStatus(state, "The cabinet is shut. The keypad guards what hangs inside.");
    deps.audio?.playCellClick?.();
    return false;
  }
  const now = deps.now ?? 0;
  state.keyFound = true;
  addInventoryItem(state, "iron-key");
  setCellStatus(state, "You lift the iron key from its hook. It is colder than the cellar.");
  recordProgress(state, now);
  deps.audio?.playPickupClink?.();
  triggerShake(state, 1.8, now);
  return true;
}

export function settleDoorDialMechanism(state, deps = {}, changedIndex = -1) {
  const now = deps.now ?? 0;
  const wasSolved = state.dialsSolved;
  const nowSolved = dialsMatchSolution(state.dials);
  state.dialsSolved = nowSolved;
  if (nowSolved) {
    if (!wasSolved) {
      setCellStatus(state, "The three dials click home. A bolt shifts deep inside the oak.");
      recordProgress(state, now);
      deps.audio?.playDialSet?.();
      deps.audio?.playHeavyClunk?.(0.5);
      triggerShake(state, 2.6, now);
    }
    return true;
  }
  if (wasSolved) {
    setCellStatus(state, "A tumbler slips out of line and the bolt settles back.");
    deps.audio?.playHeavyClunk?.(0.25);
    return false;
  }
  if (changedIndex >= 0) {
    const label = ["I", "II", "III"][changedIndex] || "";
    setCellStatus(state, "Dial " + label + " settles on " + state.dials[changedIndex] + ". The bolt holds fast.");
  }
  return false;
}

export function unlockBarredDoor(state, deps = {}) {
  if (state.doorOpen) return false;
  const now = deps.now ?? 0;
  if (!state.dialsSolved) {
    setCellStatus(state, "The iron key turns, but the three brass dials still bar the bolt.");
    deps.audio?.playWrongClunk?.();
    triggerShake(state, 3, now);
    triggerFlash(state, 230, now);
    return false;
  }
  if (!state.keyFound) {
    setCellStatus(state, "The dials have freed the bolt, but the keyhole waits for an iron key.");
    deps.audio?.playCellClick?.();
    return false;
  }
  state.keyUsed = true;
  state.doorOpen = true;
  state.won = true;
  state.openedAt = now;
  state.selectedItem = null;
  setCellStatus(state, "The bolt rolls back. The barred door groans open onto the tide-light.");
  recordProgress(state, now);
  deps.audio?.playHeavyClunk?.();
  deps.audio?.playDoorGroan?.();
  deps.audio?.playWinRise?.();
  triggerShake(state, 4.2, now);
  return true;
}

export function inspectCellarDetail(state, targetId, deps = {}) {
  const audio = deps.audio;
  if (targetId === "lantern") {
    setCellStatus(state, "The lantern's glass is furred with salt. Its flame leans toward the door.");
  } else if (targetId === "scales") {
    setCellStatus(state, "One pan holds a pinch of salt; the other a small brass weight. They hang level.");
  } else if (targetId.startsWith("tideNotch")) {
    setCellStatus(state, "A clean tide-cut in the salt-stained stone. Its brim sits level with a mark on the tide-rule; four such cuts run along the wall.");
  } else {
    setCellStatus(state, "Cold stone, rust, and salt.");
  }
  audio?.playCellClick?.();
  return false;
}

export const CABINET_KEYPAD_CODE = "2479";
export const DOOR_DIAL_SOLUTION = Object.freeze([5, 9, 4]);
export const SALT_KEEPER_SOLUTION_ORDER = Object.freeze([
  "looseBrick",
  "spendTokenOnLedgerSlot",
  "readLedgerCard",
  "enterCabinetCode",
  "takeIronKey",
  "setDoorDials",
  "useIronKeyOnDoor"
]);

function dialsMatchSolution(dials) {
  if (!Array.isArray(dials) || dials.length !== DOOR_DIAL_SOLUTION.length) return false;
  for (let i = 0; i < DOOR_DIAL_SOLUTION.length; i++) {
    if (dials[i] !== DOOR_DIAL_SOLUTION[i]) return false;
  }
  return true;
}