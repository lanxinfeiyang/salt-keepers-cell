import { setCellStatus } from "./state.js";

export function heldInventoryItems(state) {
  return state.inventory.map((itemId) => INVENTORY_ITEM_DEFS[itemId]).filter(Boolean);
}

export function addInventoryItem(state, itemId) {
  if (!INVENTORY_ITEM_DEFS[itemId] || state.inventory.includes(itemId)) return false;
  state.inventory.push(itemId);
  state.freshItemId = itemId;
  return true;
}

export function removeInventoryItem(state, itemId) {
  const at = state.inventory.indexOf(itemId);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
  return true;
}

export function selectInventoryItem(state, itemId) {
  const definition = INVENTORY_ITEM_DEFS[itemId];
  if (!definition || !state.inventory.includes(itemId)) return false;
  if (isItemSpent(state, itemId)) {
    state.selectedItem = null;
    setCellStatus(
      state,
      itemId === "tide-token"
        ? "The brass token has done its work. The ledger case stands open."
        : "The iron key has done its work. The door stands open."
    );
    return false;
  }
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    setCellStatus(state, "You lower the " + definition.lowerName + " from your hand.");
    return false;
  }
  state.selectedItem = itemId;
  setCellStatus(state, definition.name + " in hand. " + definitionUseHint(state, definition));
  return true;
}

export function resolveUseOnTarget(state, targetId) {
  const itemId = state.selectedItem;
  if (!itemId || !state.inventory.includes(itemId)) return null;
  if (itemId === "tide-token") {
    if (targetId === "ledgerSlot") {
      return { kind: "token-on-ledger-slot", itemId, targetId };
    }
    if (targetId === "ledgerFrame") {
      return { kind: "inspect", itemId, targetId, line: "The coin slot waits in the ledger's lower brass rail." };
    }
    if (targetId === "looseBrick") {
      return { kind: "inspect", itemId, targetId, line: "The hollow behind the brick is empty now." };
    }
    return { kind: "reject", itemId, targetId, line: "The brass token has no edge for that." };
  }
  if (itemId === "iron-key") {
    if (targetId === "doorKeyhole" || targetId === "barredDoor" || targetId === "door") {
      return { kind: "key-on-door", itemId, targetId };
    }
    if (targetId === "cabinetKey") {
      return { kind: "inspect", itemId, targetId, line: "The key already left the cabinet's hook." };
    }
    return { kind: "reject", itemId, targetId, line: "The iron key is cut for one lock only." };
  }
  if (itemId === "ledger-card") {
    if (targetId === "ledgerFrame" || targetId === "ledgerSlot") {
      return { kind: "inspect", itemId, targetId, line: "The ledger card is already yours to read." };
    }
    return { kind: "reject", itemId, targetId, line: "The card carries ink and riddles, not a key." };
  }
  return { kind: "reject", itemId, targetId, line: "It does not answer that." };
}

export function renderInventoryBar(state, elements, handlers = {}) {
  if (!elements || !elements.items || !elements.count || !elements.status) return;
  const held = heldInventoryItems(state);
  elements.count.textContent = held.length + (held.length === 1 ? " ITEM" : " ITEMS");
  elements.status.textContent = state.statusLine;
  elements.items.replaceChildren();
  if (held.length === 0) {
    const empty = document.createElement("span");
    empty.className = "inventory-empty";
    empty.textContent = "Empty hands. The cellar is waiting.";
    elements.items.append(empty);
    return;
  }
  for (const definition of held) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "inventory-item";
    button.dataset.item = definition.id;
    const spent = isItemSpent(state, definition.id);
    const selected = state.selectedItem === definition.id;
    if (spent) button.classList.add("spent");
    if (selected) button.classList.add("selected");
    if (state.freshItemId === definition.id) button.classList.add("fresh");
    button.setAttribute("aria-pressed", selected ? "true" : "false");
    button.title = definition.name + " — " + definitionUseHint(state, definition);
    const icon = document.createElement("canvas");
    icon.width = 76;
    icon.height = 76;
    definition.drawIcon(icon);
    const copy = document.createElement("span");
    copy.className = "item-copy";
    const name = document.createElement("strong");
    name.className = "item-name";
    name.textContent = definition.name;
    const note = document.createElement("small");
    note.className = "item-note";
    note.textContent = spent ? spentItemNote(definition.id) : definition.note;
    copy.append(name, note);
    button.append(icon, copy);
    button.addEventListener("click", () => handlers.onItemClick?.(definition.id));
    elements.items.append(button);
  }
  state.freshItemId = null;
}

function isItemSpent(state, itemId) {
  return (itemId === "tide-token" && state.tokenUsed) || (itemId === "iron-key" && state.keyUsed);
}

function spentItemNote(itemId) {
  return itemId === "tide-token" ? "Opened the ledger" : "Opened the barred door";
}

function definitionUseHint(state, definition) {
  if (definition.id === "tide-token") {
    return state.tokenUsed
      ? "The ledger case already took its impression."
      : "Use on the ledger's brass coin slot.";
  }
  if (definition.id === "iron-key" && state.keyUsed) {
    return "The key has turned. The way is open.";
  }
  return definition.useHint;
}

const INVENTORY_ITEM_DEFS = {
  "tide-token": {
    id: "tide-token",
    name: "Brass tide-token",
    lowerName: "tide-token",
    note: "Warm brass",
    useHint: "Use on the ledger's brass coin slot.",
    drawIcon: drawTideTokenIcon
  },
  "ledger-card": {
    id: "ledger-card",
    name: "Ledger card",
    lowerName: "ledger card",
    note: "Last manifest",
    useHint: "Click to read both verses.",
    drawIcon: drawLedgerCardIcon
  },
  "iron-key": {
    id: "iron-key",
    name: "Iron key",
    lowerName: "iron key",
    note: "From the hook",
    useHint: "Use on the barred door's keyhole.",
    drawIcon: drawIronKeyIcon
  }
};

export const INVENTORY_ITEM_IDS = Object.freeze(["tide-token", "ledger-card", "iron-key"]);

function drawTideTokenIcon(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 38, 38);
  ctx.save();
  ctx.translate(19, 19);
  const shadow = ctx.createRadialGradient(-4, -5, 1, 0, 0, 16);
  shadow.addColorStop(0, "#f5d98f");
  shadow.addColorStop(0.42, "#c9964c");
  shadow.addColorStop(0.82, "#805724");
  shadow.addColorStop(1, "#3f2a14");
  ctx.fillStyle = "#050b0c";
  ctx.beginPath();
  ctx.ellipse(1.4, 2.5, 15.8, 15.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(0, 0, 15.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 238, 185, 0.56)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(66, 40, 16, 0.82)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, 10.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(70, 42, 17, 0.9)";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-7.2, -1.7);
  ctx.bezierCurveTo(-4.6, -6.3, -1.7, -5.8, 0.4, -1.4);
  ctx.bezierCurveTo(2.4, 3.1, 5.1, 3.0, 7.3, -1.4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 224, 147, 0.62)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 13.6, Math.PI * 1.08, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

function drawLedgerCardIcon(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 38, 38);
  ctx.save();
  ctx.translate(19, 19);
  ctx.rotate(-0.12);
  ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
  roundRect(ctx, -13.5, -13.5, 28, 29, 2);
  ctx.fill();
  const paper = ctx.createLinearGradient(-13, -15, 14, 15);
  paper.addColorStop(0, "#f6ebc9");
  paper.addColorStop(0.6, "#e4d0a2");
  paper.addColorStop(1, "#c7ae7c");
  ctx.fillStyle = paper;
  roundRect(ctx, -14.5, -15.5, 28, 29, 2);
  ctx.fill();
  ctx.strokeStyle = "#917044";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#8e3f2e";
  ctx.fillRect(-14.5, -15.5, 4.4, 29);
  ctx.fillStyle = "rgba(76, 52, 28, 0.72)";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-6.4, -9.8 + i * 4.5, i === 3 ? 12 : 17, 0.9);
  }
  ctx.fillStyle = "rgba(126, 65, 34, 0.78)";
  ctx.fillRect(-7.5, -13.3, 13, 1.8);
  ctx.strokeStyle = "rgba(255, 252, 233, 0.65)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-8.2, -13.8);
  ctx.lineTo(11.8, -13.8);
  ctx.stroke();
  ctx.restore();
}

function drawIronKeyIcon(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 38, 38);
  ctx.save();
  ctx.translate(19, 19);
  ctx.rotate(0.48);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(-1.5, -9.8, 6.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.5, -3.2);
  ctx.lineTo(-1.5, 15);
  ctx.stroke();
  ctx.strokeStyle = "#8f9690";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-1.2, -9.5, 6.6, 0, Math.PI * 2);
  ctx.stroke();
  const shaft = ctx.createLinearGradient(-4, 0, 3, 0);
  shaft.addColorStop(0, "#5e6764");
  shaft.addColorStop(0.46, "#d5d5c6");
  shaft.addColorStop(1, "#59625f");
  ctx.strokeStyle = shaft;
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-1.2, -3.2);
  ctx.lineTo(-1.2, 13.8);
  ctx.stroke();
  ctx.strokeStyle = shaft;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-1.2, 8.2);
  ctx.lineTo(5.6, 8.2);
  ctx.moveTo(-1.2, 13.2);
  ctx.lineTo(4.5, 13.2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(176, 100, 55, 0.86)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(-1.2, -9.5, 6.6, Math.PI * 0.2, Math.PI * 0.72);
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}