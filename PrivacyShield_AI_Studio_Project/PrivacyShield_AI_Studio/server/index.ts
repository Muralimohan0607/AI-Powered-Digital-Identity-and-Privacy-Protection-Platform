import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const app = express();
const PORT = Number(process.env.PORT || 8787);
app.use(cors());
app.use(express.json({ limit: "1mb" }));

type InventoryItem = {
  id: string; category: string; service: string; purpose: string;
  shared: boolean; protection: string; createdAt: string;
};
const dataDir = path.resolve("data");
const storePath = path.join(dataDir, "demo-store.json");
fs.mkdirSync(dataDir, { recursive: true });
const seed: InventoryItem[] = [
  { id: "demo-1", category: "Contact information", service: "Sample learning portal", purpose: "Account communication", shared: true, protection: "MFA enabled", createdAt: "2026-11-12" },
  { id: "demo-2", category: "Location preference", service: "Sample map app", purpose: "Local recommendations", shared: true, protection: "Permission review needed", createdAt: "2026-11-18" },
  { id: "demo-3", category: "Profile details", service: "Sample community forum", purpose: "Public profile", shared: false, protection: "Visibility limited", createdAt: "2026-11-22" }
];
function readItems(): InventoryItem[] {
  try { return JSON.parse(fs.readFileSync(storePath, "utf8")); }
  catch { fs.writeFileSync(storePath, JSON.stringify(seed, null, 2)); return seed; }
}
function writeItems(items: InventoryItem[]) { fs.writeFileSync(storePath, JSON.stringify(items, null, 2)); }

const itemSchema = z.object({
  id: z.string().min(1), category: z.string().min(1).max(100),
  service: z.string().min(1).max(150), purpose: z.string().min(1).max(300),
  shared: z.boolean(), protection: z.string().max(100),
  createdAt: z.string().optional()
});

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "PrivacyShield demo API" }));
app.get("/api/inventory", (_req, res) => res.json({ items: readItems() }));
app.post("/api/inventory", (req, res) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid inventory record", details: parsed.error.flatten() });
  const items = readItems();
  items.unshift({ ...parsed.data, createdAt: parsed.data.createdAt || new Date().toISOString().slice(0, 10) });
  writeItems(items);
  return res.status(201).json({ item: parsed.data });
});
app.delete("/api/inventory/:id", (req, res) => {
  const items = readItems();
  const next = items.filter(x => x.id !== req.params.id);
  writeItems(next);
  return res.json({ deleted: next.length !== items.length });
});

const assessmentSchema = z.object({
  inventory: z.array(itemSchema).max(500)
});
function scoreInventory(items: InventoryItem[]) {
  const count = Math.max(items.length, 1);
  const sharedRatio = items.filter(x => x.shared).length / count;
  const weakProtection = items.filter(x => /not reviewed|permission review needed/i.test(x.protection)).length / count;
  const vaguePurpose = items.filter(x => x.purpose.trim().length < 8).length / count;
  const exposure = Math.round(sharedRatio * 100);
  const controls = Math.round(weakProtection * 100);
  const purpose = Math.round(vaguePurpose * 100);
  const controlGap = Math.round(Math.min(100, weakProtection * 80 + sharedRatio * 20));
  const score = Math.round(0.30 * exposure + 0.25 * controls + 0.25 * purpose + 0.20 * controlGap);
  const level = score >= 75 ? "Critical" : score >= 50 ? "High" : score >= 25 ? "Moderate" : "Low";
  const recommendations: string[] = [];
  if (sharedRatio > 0.4) recommendations.push("Review which services genuinely need each shared data category; remove optional sharing where it is not needed.");
  if (weakProtection > 0) recommendations.push("Review account protection and app permissions; enable MFA where available.");
  if (vaguePurpose > 0) recommendations.push("Write a clear purpose for each inventory record and periodically check whether that purpose is still necessary.");
  if (!recommendations.length) recommendations.push("Continue reviewing permissions and account security periodically; keep only the data records needed for your purposes.");
  recommendations.push("Use unique passwords with a trusted password manager; never record passwords in this inventory.");
  const factors = [
    { name: "Sharing exposure", score: exposure, explanation: `${items.filter(x => x.shared).length} of ${items.length} records are marked as shared.` },
    { name: "Protection control gaps", score: controls, explanation: `${items.filter(x => /not reviewed|permission review needed/i.test(x.protection)).length} records need a protection review.` },
    { name: "Purpose clarity", score: purpose, explanation: `${items.filter(x => x.purpose.trim().length < 8).length} records have a short or unclear purpose.` },
    { name: "Combined control gap", score: controlGap, explanation: "A simple weighted indicator combining sharing and protection review status." }
  ];
  return { id: crypto.randomUUID(), score, level, createdAt: new Date().toISOString(), factors, recommendations };
}
app.post("/api/assessments", (req, res) => {
  const parsed = assessmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid assessment input" });
  return res.json({ assessment: scoreInventory(parsed.data.inventory) });
});

app.post("/api/assistant", async (req, res) => {
  const question = String(req.body?.question || "").trim().slice(0, 1200);
  if (!question) return res.status(400).json({ error: "Enter a question." });
  if (!process.env.GEMINI_API_KEY) {
    return res.json({ answer: "Gemini is not configured yet. Add GEMINI_API_KEY to the server environment. Meanwhile: review app permissions, share only necessary information, enable MFA, use unique passwords, and read privacy notices before sharing personal data." });
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are PrivacyShield, a privacy education assistant. Give concise, practical, age-appropriate general guidance. Do not ask for passwords, government ID numbers, bank details, private keys, or other sensitive personal data. Do not claim to detect a breach or provide legal advice. If the user includes sensitive information, advise them not to share it and do not repeat it. Question: ${question}`
    });
    return res.json({ answer: result.text || "I could not generate an answer. Please try again." });
  } catch (error) {
    console.error("Gemini request failed", error);
    return res.status(502).json({ error: "AI assistant is temporarily unavailable. Check the server-side Gemini configuration." });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`PrivacyShield API running on ${PORT}`));
