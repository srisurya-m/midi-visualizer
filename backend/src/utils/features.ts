import { Midi } from "@tonejs/midi";
import axios from "axios";
import { config } from "dotenv";
import mongoose from "mongoose";
import { getInstrumentName } from "./gmInstruments";

config({ path: "./.env" });

export const connectDB = (uri: string) => {
  mongoose
    .connect(uri)
    .then((c) => console.log(`DB connected to ${c.connection.host}`))
    .catch((e) => console.log(e));
};

export const parseMidi = (buffer: Buffer) => {
  const midi = new Midi(buffer);

  const notes = midi.tracks.flatMap((track, i) =>
    track.notes.map((n) => ({
      noteNumber: n.midi,
      noteName: n.name,
      start: n.ticks,
      end: n.ticks + n.durationTicks,
      duration: n.durationTicks,
      velocity: n.velocity,
      track: track.channel ?? i,
      instrument:
        track.name ||
        getInstrumentName(track.instrument?.number) ||
        `Track ${i + 1}`,
    }))
  );

  const tracks = midi.tracks.map((t, i) => ({
    name: t.name || getInstrumentName(t.instrument?.number) || `Track ${i + 1}`,
    channel: t.channel,
  }));

  const instrumentUsageMap: Record<string, number> = {};
  for (const n of notes) {
    instrumentUsageMap[n.instrument] =
      (instrumentUsageMap[n.instrument] || 0) + 1;
  }

  const instrumentUsage = Object.entries(instrumentUsageMap).map(
    ([name, value]) => ({ name, value })
  );

  return {
    notes,
    tracks,
    tempos: midi.header.tempos,
    ticksPerQuarter: midi.header.ppq,
    rawEvents: midi.tracks.flatMap((t) => t.notes),
    instrumentUsage,
  };
};

const GEMINI_GENERATE_CONTENT_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
const API_KEY = process.env.GEMINI_API_KEY?.trim();
if (!API_KEY)
  console.warn(
    "GEMINI_API_KEY is not set. AI features will fail until configured."
  );

const compressMidi = (midiData: any) => {
  const notes = midiData?.notes || [];
  const tempos = midiData?.tempos || [];
  const ticksPerQuarter = midiData?.ticksPerQuarter ?? null;
  const totalNotes = notes.length;

  const sampleNotes = notes.slice(0, 6).map((n: any) => ({
    noteNumber: n.noteNumber,
    noteName: n.noteName,
    start: n.start,
    duration: n.duration,
    velocity: n.velocity,
    track: n.track,
  }));

  const perTrackCount: Record<string, number> = {};
  for (const n of notes) {
    const k = `t${n.track ?? 0}`;
    perTrackCount[k] = (perTrackCount[k] || 0) + 1;
  }

  return {
    ticksPerQuarter,
    tempos,
    totalNotes,
    totalTracks: Object.keys(perTrackCount).length,
    perTrackCount,
    sampleNotes,
  };
};

const extractJsonFromText = (text: string) => {
  if (!text) return null;
  const s = text.trim();
  try {
    return JSON.parse(s);
  } catch {}

  const firstCurly = s.indexOf("{");
  const firstSquare = s.indexOf("[");
  const start =
    firstCurly === -1
      ? firstSquare
      : firstCurly === -1
      ? -1
      : Math.min(firstCurly, firstSquare);
  if (start === -1) return null;

  const lastCurly = s.lastIndexOf("}");
  const lastSquare = s.lastIndexOf("]");
  const end = Math.max(lastCurly, lastSquare);
  if (end === -1 || end <= start) return null;

  const candidate = s.slice(start, end + 1);
  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
};

export const computeMidiInsights = (notes: any[]) => {
  if (!notes || notes.length === 0) {
    return {
      dynamicsSummary: { minVelocity: 0, maxVelocity: 0, dynamicRange: 0 },
      octaveDistribution: [],
      dynamics: [],
    };
  }

  const velocities = notes.map((n) => n.velocity);
  const minVelocity = Math.min(...velocities);
  const maxVelocity = Math.max(...velocities);
  const dynamicRange = maxVelocity - minVelocity;

  const dynamicsMap: Record<number, number> = {};
  for (const v of velocities)
    dynamicsMap[Math.round(v)] = (dynamicsMap[Math.round(v)] || 0) + 1;
  const dynamics = Object.entries(dynamicsMap)
    .map(([velocity, count]) => ({
      velocity: Number(velocity),
      count,
    }))
    .sort((a, b) => a.velocity - b.velocity);

  const octaveMap: Record<number, number> = {};
  for (const n of notes) {
    const octave = Math.floor(n.noteNumber / 12);
    if (octave >= 0 && octave <= 10)
      octaveMap[octave] = (octaveMap[octave] || 0) + 1;
  }
  const octaveDistribution = Object.entries(octaveMap)
    .map(([oct, count]) => ({ octave: `C${oct}`, count }))
    .sort((a, b) => parseInt(a.octave.slice(1)) - parseInt(b.octave.slice(1)));

  return {
    dynamicsSummary: { minVelocity, maxVelocity, dynamicRange },
    octaveDistribution,
    dynamics,
  };
};

export const analyzeWithAI = async (midiData: any) => {
  if (!API_KEY) {
    return {
      key: "",
      scale: "",
      tempo: 0,
      instruments: [],
      chordProgressions: [],
      tempoSeries: [],
      trackDensity: [],
      dynamics: [],
      dynamicsSummary: { minVelocity: 0, maxVelocity: 0, dynamicRange: 0 },
      octaveDistribution: [],
      summary: "No API key configured",
      instrumentUsage: midiData.instrumentUsage || [],
    };
  }

  const compressed = compressMidi(midiData);
  const schema = `{
    "key": string,
    "scale": string,
    "tempo": number,
    "instruments": string[],
    "chordProgressions": string[],
    "tempoSeries": { "time": number, "bpm": number }[],
    "trackDensity": { "instrument": string, "notes": number }[],
    "dynamics": { "velocity": number, "count": number }[],
    "summary": string
  }`;

  const prompts = [
    `You are an assistant that analyzes MIDI summaries.
Return your answer strictly as JSON ONLY (no extra text).
Follow this schema:
${schema}

MIDI SUMMARY:
${JSON.stringify(compressed)}`,
  ];

  for (let i = 0; i < prompts.length; i++) {
    const body = { contents: [{ parts: [{ text: prompts[i] }] }] };
    try {
      const res = await axios.post<any>(GEMINI_GENERATE_CONTENT_URL, body, {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": API_KEY,
        },
        timeout: 30000,
      });

      const text =
        res?.data?.candidates?.[0]?.content?.parts?.[0]?.text ??
        res?.data?.candidates?.[0]?.content?.text ??
        (typeof res?.data === "string" ? res.data : null);

      if (!text) continue;

      const parsed = extractJsonFromText(text);
      if (parsed) {
        return {
          ...parsed,
          ...computeMidiInsights(midiData.notes),
          instrumentUsage: midiData.instrumentUsage || [],
        };
      }
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        return {
          key: "",
          scale: "",
          tempo: 0,
          instruments: [],
          chordProgressions: [],
          tempoSeries: [],
          trackDensity: [],
          dynamics: [],
          dynamicsSummary: { minVelocity: 0, maxVelocity: 0, dynamicRange: 0 },
          octaveDistribution: [],
          summary: `AI auth error: ${status}`,
          instrumentUsage: midiData.instrumentUsage || [],
        };
      }
      continue;
    }
  }

  return {
    key: "",
    scale: "",
    tempo: 0,
    instruments: [],
    chordProgressions: [],
    tempoSeries: [],
    trackDensity: [],
    dynamics: [],
    dynamicsSummary: { minVelocity: 0, maxVelocity: 0, dynamicRange: 0 },
    octaveDistribution: [],
    summary: "AI analysis failed after attempts",
    instrumentUsage: midiData.instrumentUsage || [],
  };
};
