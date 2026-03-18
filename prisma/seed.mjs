import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function parseCsvLine(line) {
  // dataset.csv has no quoted commas; safe split.
  return line.split(",").map((s) => s.trim());
}

function toBool(v) {
  return String(v).toLowerCase() === "true";
}

function toNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function main() {
  const prisma = new PrismaClient();
  const csvPath = path.resolve(process.cwd(), "dataset.csv");
  if (!fs.existsSync(csvPath)) {
    throw new Error(`dataset.csv not found at ${csvPath}`);
  }

  const raw = fs.readFileSync(csvPath, "utf8");
  const lines = raw.split(/\r?\n/).filter(Boolean);
  const header = parseCsvLine(lines[0] ?? "");

  const expected = [
    "ACCOUNT_ID",
    "INIT_BALANCE",
    "IS_FRAUD",
    "TX_BEHAVIOR_ID",
    "tx_sent",
    "tx_received",
    "total_sent",
    "total_received",
    "cycle_alerts",
    "avg_tx_gap",
  ];
  for (const col of expected) {
    if (!header.includes(col)) throw new Error(`dataset.csv missing header column: ${col}`);
  }

  console.log(`Seeding from ${csvPath} (${lines.length - 1} rows)`);

  // wipe + re-seed for deterministic dev
  await prisma.accountFeature.deleteMany({});

  const batchSize = 1000;
  let batch = [];
  let created = 0;

  for (let i = 1; i < lines.length; i++) {
    const row = parseCsvLine(lines[i]);
    if (row.length < header.length) continue;

    const get = (name) => row[header.indexOf(name)];

    batch.push({
      accountId: Number(get("ACCOUNT_ID")),
      initBalance: toNum(get("INIT_BALANCE")),
      isFraud: toBool(get("IS_FRAUD")),
      txBehaviorId: Number(get("TX_BEHAVIOR_ID")),
      txSent: toNum(get("tx_sent")),
      txReceived: toNum(get("tx_received")),
      totalSent: toNum(get("total_sent")),
      totalReceived: toNum(get("total_received")),
      cycleAlerts: toNum(get("cycle_alerts")),
      avgTxGap: toNum(get("avg_tx_gap")),
    });

    if (batch.length >= batchSize) {
      await prisma.accountFeature.createMany({ data: batch, skipDuplicates: true });
      created += batch.length;
      console.log(`  inserted ${created}`);
      batch = [];
    }
  }

  if (batch.length) {
    await prisma.accountFeature.createMany({ data: batch, skipDuplicates: true });
    created += batch.length;
  }

  const total = await prisma.accountFeature.count();
  const fraud = await prisma.accountFeature.count({ where: { isFraud: true } });
  const cycles = await prisma.accountFeature.count({ where: { cycleAlerts: { gt: 0 } } });
  console.log(`Done. total=${total} fraud=${fraud} cycleAlerts>0=${cycles}`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

