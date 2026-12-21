// Packs The Salt Keeper's Cell for make.fun: mirror the playable files into the
// requested delivery folder, then seal them with the vendored dossier builder.

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

export const DELIVERY_CAPS: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

export function mirrorDirectory(sourceDir: string, destinationDir: string): void {
  if (resolve(sourceDir) === resolve(destinationDir)) return;
  if (existsSync(destinationDir)) rmSync(destinationDir, { recursive: true, force: true });
  cpSync(sourceDir, destinationDir, { recursive: true });
}

export function stageRoomAndRenders(projectDir: string, deliveryDir: string): void {
  mkdirSync(deliveryDir, { recursive: true });
  mirrorDirectory(resolve(projectDir, "game"), resolve(deliveryDir, "game"));
  mirrorDirectory(resolve(projectDir, "screenshots"), resolve(deliveryDir, "screenshots"));
}

export function sealDossier(deliveryDir: string, caps: DossierCaps = DELIVERY_CAPS): number {
  const dossierBytes = buildDossier(deliveryDir, caps);
  writeFileSync(resolve(deliveryDir, "dossier.json"), dossierBytes);
  return dossierBytes.byteLength;
}

function resolveDeliveryRoot(): string {
  const configured = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return resolve(configured || "./out");
}

function explainRefusal(error: DossierError, deliveryDir: string): void {
  console.error(`Dossier refused for ${deliveryDir}: ${error.message}`);
  if (error.limit) console.error(`Limit involved: ${error.limit}`);
}

const sourceRoot = fileURLToPath(new URL(".", import.meta.url));
const outputRoot = resolveDeliveryRoot();

try {
  stageRoomAndRenders(sourceRoot, outputRoot);
  if (!statSync(resolve(outputRoot, "game", "index.html")).isFile()) {
    throw new Error("game/index.html must be a regular file");
  }
  const writtenBytes = sealDossier(outputRoot, DELIVERY_CAPS);
  console.log(`Packed game and screenshots into ${outputRoot}`);
  console.log(`Wrote dossier.json (${writtenBytes} bytes) with ${DELIVERY_CAPS.screenshots?.max ?? 0} allowed renders`);
} catch (error) {
  if (error instanceof DossierError) {
    explainRefusal(error, outputRoot);
    process.exitCode = 1;
  } else {
    throw error;
  }
}