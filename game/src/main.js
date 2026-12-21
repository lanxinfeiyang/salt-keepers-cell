import { createCellState, getFlashOpacity, getShakeOffset, setCellStatus, updateCellAnimations, updateStallTimer } from "./state.js";
import { unlockCellAudio, playCellClick, playPickupClink, playKeypadBeep, playDialRatchet, playDialSet, playLedgerSlide, playHeavyClunk, playDoorGroan, playWinRise, playWrongClunk } from "./audio.js";
import { getHotspotById, getHotspotPrompt, pointerToCanvasPoint, updateHotspotCursor } from "./hotspots.js";
import { renderInventoryBar, selectInventoryItem } from "./inventory.js";
import { collectIronKeyFromCabinet, collectTideTokenFromBrick, solveTideChain } from "./puzzleChain.js";
import { backspaceKeypadEntry, bindKeypadControls, clearKeypadEntry, enterKeypadDigit, renderKeypadPanel, submitKeypadCode } from "./keypadLock.js";
import { bindDialControls, renderDialPanel, setDialCombination } from "./dialLock.js";
import { bindLedgerCardControls, closeLedgerCard, openLedgerCardInHand, renderLedgerCardVisibility, renderLedgerRiddle } from "./ledgerCard.js";
import { createStoneCellarBackdrop, setupSceneCanvas } from "./renderer.js";
import { drawSaltKeeperRoom } from "./room.js";

const SHOT_TIME = 4200;
const KNOWN_SHOTS = ["cover", "keypad", "ledger", "escape"];

export function bootSaltKeeperCell() {
  const stage = document.getElementById("stage");
  const canvas = document.getElementById("scene");
  const surface = setupSceneCanvas(canvas);
  const now = performance.now();
  const state = createCellState(now);
  const backdrop = createStoneCellarBackdrop(surface.dpr);
  const elements = collectCellElements();
  const shotParam = new URLSearchParams(window.location.search).get("shot");
  const shotName = KNOWN_SHOTS.includes(shotParam) ? shotParam : null;
  const audio = {
    unlock: unlockCellAudio,
    playCellClick,
    playPickupClink,
    playKeypadBeep,
    playDialRatchet,
    playDialSet,
    playLedgerSlide,
    playHeavyClunk,
    playDoorGroan,
    playWinRise,
    playWrongClunk
  };
  const app = {
    stage,
    canvas,
    ctx: surface.ctx,
    dpr: surface.dpr,
    backdrop,
    state,
    elements,
    shotName,
    audio,
    deps: null,
    pointer: { x: 0, y: 0 },
    lastFrameAt: now,
    rafId: 0
  };
  const deps = {
    audio,
    get now() {
      return state.shotMode ? SHOT_TIME : performance.now();
    },
    syncUI: () => refreshCellInterface(app)
  };
  app.deps = deps;

  if (shotName) {
    state.shotMode = true;
    state.frozen = true;
    stage.classList.add("shot-mode");
    stage.dataset.shot = shotName;
  }
  renderLedgerRiddle(elements);
  bindCellInterface(app);
  fitCellStage(app);
  window.addEventListener("resize", () => fitCellStage(app));

  syncCellInterface(app);
  drawCellSurface(app, SHOT_TIME);

  if (shotName) {
    applyShotPreset(app, shotName);
    syncCellInterface(app);
    drawCellSurface(app, SHOT_TIME);
    window.__shotReady = true;
    return app;
  }

  window.__shotReady = true;
  app.lastFrameAt = performance.now();
  app.rafId = requestAnimationFrame((timestamp) => runCellAnimationFrame(app, timestamp));
  return app;
}

export function applyShotPreset(app, shotName) {
  const { state } = app;
  const shotDeps = { audio: app.audio, now: SHOT_TIME, syncUI: () => {} };
  state.frozen = true;
  state.shotMode = true;
  state.cardOpen = false;
  state.activeOverlay = null;
  state.selectedItem = null;
  state.lastProgressAt = SHOT_TIME;

  collectTideTokenFromBrick(state, shotDeps);
  state.selectedItem = "tide-token";
  solveTideChain(state, "ledgerSlot", shotDeps);
  state.ledgerSlide = 1;
  state.selectedItem = null;

  if (shotName === "cover") {
    state.statusLine = "The ledger case is open. Four quiet cuts wait along the stone wall.";
    return;
  }

  if (shotName === "keypad") {
    for (const digit of "2479") enterKeypadDigit(state, digit, shotDeps);
    state.cabinetSlide = 0.58;
    state.keypadErrorAt = -1;
    state.selectedItem = null;
    state.statusLine = "The latch gives. The iron cabinet hangs ajar, an iron key glinting on the hook inside.";
    return;
  }

  if (shotName === "ledger") {
    openLedgerCardInHand(state);
    state.statusLine = "The ledger card is open in hand. Its two verses wait to be read.";
    return;
  }

  if (shotName === "escape") {
    for (const digit of "2479") enterKeypadDigit(state, digit, shotDeps);
    state.cabinetSlide = 1;
    state.keypadEntry = "2479";
    collectIronKeyFromCabinet(state, shotDeps);
    state.selectedItem = "iron-key";
    setDialCombination(state, [5, 9, 4], shotDeps);
    solveTideChain(state, "doorKeyhole", shotDeps);
    state.doorSlide = 1;
    state.cabinetSlide = 1;
    state.ledgerSlide = 1;
    state.selectedItem = null;
    state.statusLine = "The lock yields. You step out two hours after high water, salt on your hands and the tide at your heel.";
  }
}

export function runCellAnimationFrame(app, timestamp) {
  if (!app || app.state.shotMode) return;
  const { state, elements } = app;
  const now = typeof timestamp === "number" ? timestamp : performance.now();
  const dt = Math.min(0.06, Math.max(0, (now - app.lastFrameAt) / 1000));
  app.lastFrameAt = now;
  updateCellAnimations(state, dt);

  if (state.keypadErrorAt >= 0 && now - state.keypadErrorAt > 420) {
    state.keypadErrorAt = -1;
    renderKeypadPanel(state, elements);
  }

  if (updateStallTimer(state, now)) syncHintInterface(app);

  const shake = getShakeOffset(state, now);
  app.stage.style.setProperty("--shake-x", shake.x.toFixed(2) + "px");
  app.stage.style.setProperty("--shake-y", shake.y.toFixed(2) + "px");
  const flash = getFlashOpacity(state, now);
  elements.flashLayer.style.opacity = flash > 0 ? flash.toFixed(3) : "0";

  drawCellSurface(app, now);
  app.rafId = requestAnimationFrame((nextTimestamp) => runCellAnimationFrame(app, nextTimestamp));
}

export function drawCellSurface(app, now) {
  const ctx = app.ctx;
  ctx.setTransform(app.dpr, 0, 0, app.dpr, 0, 0);
  ctx.clearRect(0, 0, 1280, 720);
  drawSaltKeeperRoom(ctx, app.state, app.backdrop, now);
}

export function syncCellInterface(app) {
  const { state, elements, stage } = app;
  renderInventoryBar(
    state,
    { items: elements.inventoryItems, count: elements.inventoryCount, status: elements.statusLine },
    { onItemClick: (itemId) => handleInventoryItemClick(app, itemId) }
  );
  renderKeypadPanel(state, elements);
  renderDialPanel(state, elements);
  renderLedgerCardVisibility(state, elements);
  syncHintInterface(app);
  if (elements.winBanner) elements.winBanner.hidden = !state.won;
  stage.classList.toggle("escaped", state.won);
  stage.classList.toggle("reading", state.cardOpen);
  stage.dataset.token = state.tokenFound ? "1" : "0";
  stage.dataset.ledger = state.ledgerCaseOpen ? "1" : "0";
  stage.dataset.keypad = state.keypadSolved ? "1" : "0";
  stage.dataset.cabinet = state.cabinetOpen ? "1" : "0";
  stage.dataset.key = state.keyFound ? "1" : "0";
  stage.dataset.dials = state.dials.join("");
  stage.dataset.dialsSolved = state.dialsSolved ? "1" : "0";
  stage.dataset.door = state.doorOpen ? "1" : "0";
  stage.dataset.won = state.won ? "1" : "0";
  updateHoverTooltip(app);
}

export function fitCellStage(app) {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  app.stage.style.setProperty("--stage-scale", String(Math.max(0.25, scale)));
}

export function handleInventoryItemClick(app, itemId) {
  const { state } = app;
  unlockCellAudio();
  if (itemId === "ledger-card") {
    if (state.cardOpen) {
      closeLedgerCard(state);
      setCellStatus(state, "You tuck the ledger card away.");
    } else {
      state.selectedItem = null;
      openLedgerCardInHand(state);
      setCellStatus(state, "The ledger card is open in hand. Read both verses.");
    }
    playCellClick();
    refreshCellInterface(app);
    return;
  }
  if (state.cardOpen) closeLedgerCard(state);
  selectInventoryItem(state, itemId);
  playCellClick();
  refreshCellInterface(app);
}

export function handleHotspotClick(app, hotspot) {
  const { state } = app;
  if (!hotspot) return;
  if (hotspot.id === "ledgerFrame" && state.cardOwned && state.ledgerCaseOpen && !state.selectedItem) {
    openLedgerCardInHand(state);
    setCellStatus(state, "The ledger card is open in hand. Read both verses.");
    playCellClick();
    refreshCellInterface(app);
    return;
  }
  solveTideChain(state, hotspot.id, app.deps);
  refreshCellInterface(app);
}

function bindCellInterface(app) {
  const { canvas, state, elements, deps } = app;
  const unlock = () => {
    if (!state.shotMode) app.audio.unlock();
  };
  window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  window.addEventListener("keydown", unlock, { capture: true });

  canvas.addEventListener("pointermove", (event) => {
    if (state.cardOpen) return;
    const point = pointerToCanvasPoint(canvas, event);
    app.pointer = point;
    const hotspot = updateHotspotCursor(canvas, state, point.x, point.y);
    updateHoverTooltip(app, hotspot);
  });

  canvas.addEventListener("pointerleave", () => {
    state.hoverId = null;
    canvas.style.cursor = "default";
    hideHoverTooltip(app);
  });

  app.stage.addEventListener("pointermove", (event) => {
    if (event.target === canvas) return;
    state.hoverId = null;
    hideHoverTooltip(app);
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || state.cardOpen) return;
    unlock();
    const point = pointerToCanvasPoint(canvas, event);
    app.pointer = point;
    const hotspot = updateHotspotCursor(canvas, state, point.x, point.y);
    if (!hotspot) {
      if (state.selectedItem) {
        state.selectedItem = null;
        setCellStatus(state, "You lower what you were holding.");
        playCellClick();
        refreshCellInterface(app);
      }
      return;
    }
    state.hoverId = hotspot.id;
    hideHoverTooltip(app);
    handleHotspotClick(app, hotspot);
  });

  bindLedgerCardControls(elements, state, {
    audio: app.audio,
    onChange: () => {
      setCellStatus(state, "You tuck the ledger card away.");
      refreshCellInterface(app);
    }
  });
  bindKeypadControls(elements, state, deps);
  bindDialControls(elements, state, deps);

  window.addEventListener("keydown", (event) => {
    if (state.shotMode) return;
    unlock();
    if (event.key === "Escape") {
      if (state.cardOpen) {
        closeLedgerCard(state);
        setCellStatus(state, "You tuck the ledger card away.");
        refreshCellInterface(app);
      } else if (state.selectedItem) {
        state.selectedItem = null;
        setCellStatus(state, "You lower what you were holding.");
        refreshCellInterface(app);
      }
      return;
    }
    if (state.cardOpen) return;
    if (/^[0-9]$/.test(event.key)) {
      if (state.cabinetOpen) return;
      event.preventDefault();
      pulseKeypadKey(elements, event.key);
      enterKeypadDigit(state, event.key, deps);
      refreshCellInterface(app);
      return;
    }
    if (event.key === "Backspace") {
      if (state.cabinetOpen) return;
      event.preventDefault();
      backspaceKeypadEntry(state, deps);
      refreshCellInterface(app);
      return;
    }
    if (event.key === "Enter") {
      const origin = event.target;
      if (origin instanceof Element && origin.closest("button, a, input, select, textarea")) return;
      if (state.cabinetOpen) return;
      event.preventDefault();
      pulseKeypadKey(elements, "enter");
      submitKeypadCode(state, deps);
      refreshCellInterface(app);
      return;
    }
    if (event.key === "c" || event.key === "C") {
      pulseKeypadKey(elements, "clear");
      clearKeypadEntry(state, deps);
      refreshCellInterface(app);
    }
  });
}

function refreshCellInterface(app) {
  syncCellInterface(app);
  drawCellSurface(app, app.state.shotMode ? SHOT_TIME : performance.now());
}

function syncHintInterface(app) {
  const { state, elements } = app;
  if (!elements.hintRibbon || !elements.hintText) return;
  const show = Boolean(state.hintVisible && state.hintText && !state.won && !state.cardOpen);
  elements.hintRibbon.hidden = !show;
  elements.hintText.textContent = show ? state.hintText : "";
}

function updateHoverTooltip(app, hotspotOverride = null) {
  const { state, elements } = app;
  if (!elements.hoverTooltip) return;
  const hotspot = hotspotOverride || (state.hoverId ? getHotspotById(state.hoverId) : null);
  if (!hotspot || state.cardOpen || state.won) {
    hideHoverTooltip(app);
    return;
  }
  elements.hoverTitle.textContent = hotspot.label;
  elements.hoverPrompt.textContent = getHotspotPrompt(state, hotspot);
  const left = Math.min(1040, Math.max(8, app.pointer.x + 16));
  const top = app.pointer.y > 560 ? Math.max(8, app.pointer.y - 58) : app.pointer.y + 18;
  elements.hoverTooltip.style.left = left.toFixed(1) + "px";
  elements.hoverTooltip.style.top = top.toFixed(1) + "px";
  elements.hoverTooltip.hidden = false;
}

function hideHoverTooltip(app) {
  if (app.elements.hoverTooltip) app.elements.hoverTooltip.hidden = true;
}

function pulseKeypadKey(elements, key) {
  if (!elements.keypadGrid) return;
  const button = elements.keypadGrid.querySelector('[data-key="' + key + '"]');
  if (!button) return;
  button.classList.add("pressed");
  window.setTimeout(() => button.classList.remove("pressed"), 90);
}

function collectCellElements() {
  const byId = (id) => document.getElementById(id);
  return {
    stage: byId("stage"),
    canvas: byId("scene"),
    overlay: byId("overlay"),
    keypadPanel: byId("keypad-panel"),
    keypadDisplay: byId("keypad-display"),
    keypadGrid: byId("keypad-grid"),
    keypadStatus: byId("keypad-status"),
    dialPanel: byId("dial-panel"),
    dialRow: byId("dial-row"),
    dialStatus: byId("dial-status"),
    dialWheels: Array.from(document.querySelectorAll(".dial-wheel")),
    roomCard: byId("room-card"),
    ledgerBackdrop: byId("ledger-backdrop"),
    ledgerCard: byId("ledger-card"),
    ledgerClose: byId("ledger-close"),
    manifestBody: byId("manifest-body"),
    ledgerFoot: document.querySelector(".ledger-foot"),
    ledgerTitle: document.querySelector(".ledger-title"),
    ledgerSubtitle: document.querySelector(".ledger-subtitle"),
    hintRibbon: byId("hint-ribbon"),
    hintText: byId("hint-text"),
    winBanner: byId("win-banner"),
    inventoryBar: byId("inventory-bar"),
    inventoryCount: byId("inventory-count"),
    inventoryItems: byId("inventory-items"),
    statusLine: byId("status-line"),
    hoverTooltip: byId("hover-tooltip"),
    hoverTitle: byId("hover-title"),
    hoverPrompt: byId("hover-prompt"),
    flashLayer: byId("flash-layer")
  };
}

bootSaltKeeperCell();