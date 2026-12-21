import { addInventoryItem } from "./inventory.js";

export function openLedgerCardInHand(state) {
  if (!state.cardOwned || !state.inventory.includes("ledger-card")) return false;
  state.cardOpen = true;
  state.activeOverlay = "ledger";
  return true;
}

export function closeLedgerCard(state) {
  if (!state.cardOpen) return false;
  state.cardOpen = false;
  state.activeOverlay = null;
  return true;
}

export function slideLedgerCaseAside(state) {
  if (state.ledgerCaseOpen) return false;
  state.ledgerCaseOpen = true;
  state.tokenUsed = true;
  addInventoryItem(state, "ledger-card");
  state.cardOwned = state.inventory.includes("ledger-card");
  return true;
}

export function ledgerCaseSlideAmount(state) {
  return easeOutCubic(clamp01(state.ledgerSlide));
}

export function renderLedgerRiddle(elements) {
  if (!elements || !elements.manifestBody) return;
  elements.manifestBody.replaceChildren();
  for (const stanza of LEDGER_RIDDLE.stanzas) {
    const section = document.createElement("section");
    section.className = "manifest-stanza";
    const numeral = document.createElement("p");
    numeral.className = "manifest-numeral";
    numeral.textContent = stanza.numeral;
    const verse = document.createElement("p");
    verse.className = "manifest-verse";
    stanza.clauses.forEach((text) => {
      const span = document.createElement("span");
      span.className = "clause";
      span.textContent = text;
      verse.append(span);
    });
    section.append(numeral, verse);
    elements.manifestBody.append(section);
  }
  if (elements.ledgerFoot) elements.ledgerFoot.textContent = LEDGER_RIDDLE.footer;
  if (elements.ledgerTitle) elements.ledgerTitle.textContent = LEDGER_RIDDLE.title;
  if (elements.ledgerSubtitle) elements.ledgerSubtitle.textContent = LEDGER_RIDDLE.subtitle;
}

export function renderLedgerCardVisibility(state, elements) {
  if (!elements) return;
  if (elements.ledgerCard) elements.ledgerCard.hidden = !state.cardOpen;
  if (elements.ledgerBackdrop) elements.ledgerBackdrop.hidden = !state.cardOpen;
  if (elements.stage) elements.stage.classList.toggle("reading", state.cardOpen);
}

export function bindLedgerCardControls(elements, state, handlers = {}) {
  const close = () => {
    if (!closeLedgerCard(state)) return;
    handlers.audio?.playCellClick?.();
    handlers.onChange?.();
  };
  elements.ledgerClose?.addEventListener("click", close);
  elements.ledgerBackdrop?.addEventListener("click", close);
}

function easeOutCubic(value) {
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export const LEDGER_RIDDLE = Object.freeze({
  title: "The Last Manifest",
  subtitle: "of the drowned salt house",
  stanzas: Object.freeze([
    Object.freeze({
      numeral: "I.",
      clauses: Object.freeze([
        "Four hulls went out with the evening flood:",
        "HERON, GULL, CORMORANT, WREN.",
        "Each left its cut where the flood stood.",
        "Read all four brims against the tide-rule,",
        "lowest first, for the cabinet."
      ])
    }),
    Object.freeze({
      numeral: "II.",
      clauses: Object.freeze([
        "Three ships the Keeper trusted alone:",
        "HERON, CORMORANT, then WREN.",
        "Count the letters in each name; turn",
        "the door's brass dials to those tallies,",
        "left to right."
      ])
    })
  ]),
  footer: "What the room gives, keep in hand."
});