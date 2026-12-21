export function createCellState(now = 0) {
  return {
    tokenFound: false,
    tokenUsed: false,
    brickPried: false,
    ledgerCaseOpen: false,
    ledgerSlide: 0,
    cardOwned: false,
    cardOpen: false,
    keypadEntry: "",
    keypadSolved: false,
    keypadErrorAt: -1,
    cabinetOpen: false,
    cabinetSlide: 0,
    keyFound: false,
    dials: [3, 0, 8],
    dialRotations: [-108, 0, -288],
    dialsSolved: false,
    keyUsed: false,
    doorOpen: false,
    doorSlide: 0,
    won: false,
    openedAt: null,
    inventory: [],
    selectedItem: null,
    activeOverlay: null,
    statusLine: "The lamp breathes. Salt glints on the cellar wall.",
    hintVisible: false,
    hintText: "",
    lastProgressAt: now,
    hoverId: null,
    shakeStart: -1,
    shakeStrength: 0,
    flashStart: -1,
    flashDuration: 0,
    shotMode: false,
    frozen: false,
    freshItemId: null
  };
}

export function recordProgress(state, now) {
  state.lastProgressAt = now;
  if (state.hintVisible || state.hintText) {
    state.hintVisible = false;
    state.hintText = "";
    return true;
  }
  return false;
}

export function updateCellAnimations(state, dtSeconds) {
  if (state.frozen) return;
  const step = clamp(dtSeconds, 0, 0.06);
  state.ledgerSlide = moveToward(state.ledgerSlide, state.ledgerCaseOpen ? 1 : 0, step / 0.4);
  state.cabinetSlide = moveToward(state.cabinetSlide, state.cabinetOpen ? 1 : 0, step / 0.86);
  state.doorSlide = moveToward(state.doorSlide, state.doorOpen ? 1 : 0, step / 1.35);
}

export function updateStallTimer(state, now) {
  if (state.frozen) return false;
  if (state.won) {
    if (state.hintVisible) {
      state.hintVisible = false;
      state.hintText = "";
      return true;
    }
    return false;
  }
  const stalled = now - state.lastProgressAt >= 90000;
  if (stalled) {
    const nextHint = describeStallHint(state);
    if (nextHint && (!state.hintVisible || state.hintText !== nextHint)) {
      state.hintVisible = true;
      state.hintText = nextHint;
      return true;
    }
    return false;
  }
  if (state.hintVisible) {
    state.hintVisible = false;
    state.hintText = "";
    return true;
  }
  return false;
}

export function describeStallHint(state) {
  if (!state.tokenFound) {
    return "Something low on the left wall sits prouder than the stones around it.";
  }
  if (!state.ledgerCaseOpen) {
    return "The framed ledger has a narrow brass slot in its lower rail. Brass answers brass.";
  }
  if (!state.cardOwned) {
    return "The ledger case has slid aside. Look for what rested in the recess.";
  }
  if (!state.cabinetOpen) {
    return "Four cuts level with the marks on the tide-rule. The cabinet wants their heights, lowest first.";
  }
  if (!state.keyFound) {
    return "The cabinet has breathed open. Look to the hook inside for something iron.";
  }
  if (!state.dialsSolved) {
    return "The second verse counts letters, not names: HERON, then CORMORANT, then WREN.";
  }
  if (!state.doorOpen) {
    return "The dials have settled. The iron key answers the keyhole beneath them.";
  }
  return "";
}

export function isRoomSolved(state) {
  return Boolean(state.won && state.doorOpen && state.dialsSolved && state.keyUsed);
}

export function triggerShake(state, strength, now) {
  state.shakeStart = now;
  state.shakeStrength = strength;
}

export function triggerFlash(state, duration, now = 0) {
  state.flashStart = now;
  state.flashDuration = duration;
}

export function setCellStatus(state, text) {
  if (typeof text === "string" && text.length > 0) state.statusLine = text;
}

export function getShakeOffset(state, now) {
  if (state.shakeStart < 0 || state.shakeStrength <= 0) return { x: 0, y: 0, active: false };
  const age = now - state.shakeStart;
  if (age < 0 || age > 280) return { x: 0, y: 0, active: false };
  const falloff = 1 - age / 280;
  const amplitude = state.shakeStrength * falloff * falloff;
  return {
    x: Math.sin(age * 0.083) * amplitude,
    y: Math.cos(age * 0.117) * amplitude * 0.62,
    active: true
  };
}

export function getFlashOpacity(state, now) {
  if (state.flashStart < 0 || state.flashDuration <= 0) return 0;
  const age = now - state.flashStart;
  if (age < 0 || age >= state.flashDuration) return 0;
  return (1 - age / state.flashDuration) * 0.68;
}

function moveToward(current, target, step) {
  if (current < target) return Math.min(target, current + step);
  if (current > target) return Math.max(target, current - step);
  return target;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}