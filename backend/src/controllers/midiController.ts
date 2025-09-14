import { Request, Response } from "express";
import fs from "fs";
import { analyzeWithAI, parseMidi } from "../utils/features";

// Upload MIDI and parse
export const uploadMidiController = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const midiBuffer = fs.readFileSync(file.path);
    const midiData = parseMidi(midiBuffer);

    // Delete temp file after reading
    fs.unlinkSync(file.path);

    return res.json(midiData);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to parse MIDI" });
  }
};

// Analyze MIDI with Gemini AI
export const analyzeMidiController = async (req: Request, res: Response) => {
  try {
    const midiData = req.body.midiData;
    if (!midiData)
      return res.status(400).json({ error: "No MIDI data provided" });

    const aiAnalysis = await analyzeWithAI(midiData);
    return res.json(aiAnalysis);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "AI analysis failed" });
  }
};
