export const ROOM_HOTSPOTS = Object.freeze([
  Object.freeze({ id: "cabinetKey", label: "Iron key", x: 96, y: 350, width: 62, height: 92, priority: 95, active: (state) => state.cabinetSlide > 0.15 && !state.keyFound }),
  Object.freeze({ id: "ledgerSlot", label: "Ledger coin slot", x: 682, y: 280, width: 100, height: 46, priority: 90, active: () => true }),
  Object.freeze({ id: "looseBrick", label: "Loose brick", x: 18, y: 544, width: 64, height: 42, priority: 85, active: () => true }),
  Object.freeze({ id: "doorKeyhole", label: "Door keyhole", x: 1048, y: 474, width: 100, height: 92, priority: 84, active: (state) => !state.doorOpen }),
  Object.freeze({ id: "ledgerFrame", label: "Framed shipping ledger", x: 482, y: 72, width: 316, height: 256, priority: 45, active: () => true }),
  Object.freeze({ id: "lantern", label: "Salt-rimed lantern", x: 498, y: 332, width: 72, height: 118, priority: 35, active: () => true }),
  Object.freeze({ id: "scales", label: "Merchant's scales", x: 712, y: 342, width: 136, height: 114, priority: 35, active: () => true }),
  Object.freeze({ id: "tideNotchSeven", label: "Tide notch", x: 38, y: 311, width: 52, height: 34, priority: 30, active: () => true }),
  Object.freeze({ id: "tideNotchTwo", label: "Tide notch", x: 412, y: 481, width: 52, height: 34, priority: 31, active: () => true }),
  Object.freeze({ id: "tideNotchNine", label: "Tide notch", x: 850, y: 243, width: 52, height: 34, priority: 32, active: () => true }),
  Object.freeze({ id: "tideNotchFour", label: "Tide notch", x: 1226, y: 413, width: 52, height: 34, priority: 33, active: () => true }),
  Object.freeze({ id: "barredDoor", label: "Barred oak door", x: 976, y: 92, width: 234, height: 500, priority: 20, active: () => true }),
  Object.freeze({ id: "cabinetDoor", label: "Iron cabinet", x: 94, y: 238, width: 290, height: 326, priority: 10, active: () => true })
]);

export function pickHotspot(state, x, y) {
  for (const hotspot of HOTSPOTS_BY_PRIORITY) {
    if (!hotspot.active(state)) continue;
    if (hotspotContains(hotspot, x, y)) return hotspot;
  }
  return null;
}

export function isHotspotActive(state, hotspotId) {
  const hotspot = getHotspotById(hotspotId);
  return Boolean(hotspot && hotspot.active(state));
}

export function getHotspotPrompt(state, hotspot) {
  if (!hotspot) return "";
  switch (hotspot.id) {
    case "looseBrick":
      return state.tokenFound
        ? "A dark hollow behind the loosened brick."
        : "One brick sits proud of the mortar. Pry it loose.";
    case "ledgerSlot":
      if (state.ledgerCaseOpen) return "The coin slot has served its purpose.";
      if (state.selectedItem === "tide-token") return "Press the brass token into the slot.";
      return "A narrow brass coin slot in the ledger's lower rail.";
    case "ledgerFrame":
      if (state.cardOpen) return "The ledger card is open in hand.";
      if (state.cardOwned) return "Click to read the ledger card in your hand.";
      if (state.ledgerCaseOpen) return "The velvet recess inside the case is empty.";
      return "A salt-fogged shipping ledger, its case latched shut.";
    case "cabinetKey":
      return state.keyFound ? "The hook inside is empty." : "An iron key hangs from the hook inside.";
    case "doorKeyhole":
      if (state.doorOpen) return "The way stands open.";
      if (state.selectedItem === "iron-key") return "Fit the iron key into the keyhole.";
      if (state.dialsSolved) return "The dials have settled. The keyhole waits for iron.";
      return "An iron keyhole beneath three brass dials.";
    case "barredDoor":
      if (state.doorOpen) return "Tide-light pours through the open doorway.";
      if (state.dialsSolved) return "The bolt is free of the dials, but the keyhole still holds it.";
      return "Heavy oak, three brass dials, and a cold keyhole.";
    case "lantern":
      return "The only warm thing in the cellar.";
    case "scales":
      return "The pans hang level. Salt dusts one side.";
    case "cabinetDoor":
      return state.cabinetOpen ? "The iron cabinet hangs open." : "Rusted iron with a four-figure latch.";
    case "tideNotchSeven":
    case "tideNotchTwo":
    case "tideNotchNine":
    case "tideNotchFour":
      return "A clean cut in the tide-stained stone; one of four.";
    default:
      return "";
  }
}

export function updateHotspotCursor(canvas, state, x, y) {
  const hotspot = pickHotspot(state, x, y);
  state.hoverId = hotspot ? hotspot.id : null;
  canvas.style.cursor = hotspot ? "pointer" : "default";
  return hotspot;
}

export function pointerToCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / Math.max(1, rect.width);
  const scaleY = 720 / Math.max(1, rect.height);
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

export function getHotspotById(hotspotId) {
  return ROOM_HOTSPOTS.find((hotspot) => hotspot.id === hotspotId) || null;
}

export function hotspotContains(hotspot, x, y) {
  return x >= hotspot.x && x <= hotspot.x + hotspot.width && y >= hotspot.y && y <= hotspot.y + hotspot.height;
}

const HOTSPOTS_BY_PRIORITY = Object.freeze([...ROOM_HOTSPOTS].sort((a, b) => b.priority - a.priority));
