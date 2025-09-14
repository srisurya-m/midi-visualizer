import { Download, Play, Settings } from "lucide-react";
import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MidiNote {
  noteNumber: number;
  noteName: string;
  start: number;
  end: number;
  duration: number;
  velocity: number;
  track: number;
}

interface PianoRollProps {
  midiData: {
    notes: MidiNote[];
    tracks: any[];
    ticksPerQuarter: number;
    tempos: any[];
  };
  fileName: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: number | string;
}

const PianoRoll: React.FC<PianoRollProps> = ({ midiData, fileName }) => {
  const chartData = useMemo(() => {
    if (!midiData?.notes) return [];

    type TimeSlot = {
      time: number;
      notes: MidiNote[];
    };

    const timeSlots = new Map<number, TimeSlot>();
    const timeResolution = midiData.ticksPerQuarter / 4; // 16th note resolution

    midiData.notes.forEach((note: MidiNote) => {
      const timeSlot = Math.floor(note.start / timeResolution) * timeResolution;
      if (!timeSlots.has(timeSlot)) {
        timeSlots.set(timeSlot, { time: timeSlot, notes: [] });
      }
      timeSlots.get(timeSlot)!.notes.push(note);
    });

    return Array.from(timeSlots.values())
      .map((slot) => ({
        time: slot.time,
        noteCount: slot.notes.length,
        avgPitch:
          slot.notes.reduce(
            (sum: number, note: MidiNote) => sum + note.noteNumber,
            0
          ) / slot.notes.length,
        avgVelocity:
          slot.notes.reduce(
            (sum: number, note: MidiNote) => sum + note.velocity,
            0
          ) / slot.notes.length,
        tracks: slot.notes.reduce(
          (acc: Record<string, number>, note: MidiNote) => {
            acc[`track${note.track}`] = (acc[`track${note.track}`] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>
        ),
      }))
      .sort((a, b) => a.time - b.time);
  }, [midiData]);

  const stats = useMemo(() => {
    if (!midiData?.notes) return null;

    const notes: MidiNote[] = midiData.notes;
    const totalDuration =
      Math.max(...notes.map((n: MidiNote) => n.end)) -
      Math.min(...notes.map((n: MidiNote) => n.start));
    const avgVelocity =
      notes.reduce((sum: number, note: MidiNote) => sum + note.velocity, 0) /
      notes.length;
    const pitchRange = {
      lowest: Math.min(...notes.map((n: MidiNote) => n.noteNumber)),
      highest: Math.max(...notes.map((n: MidiNote) => n.noteNumber)),
    };

    return {
      totalNotes: notes.length,
      totalTracks: new Set(notes.map((n: MidiNote) => n.track)).size,
      avgVelocity: Math.round(avgVelocity),
      duration: Math.round(totalDuration / midiData.ticksPerQuarter),
      pitchRange,
    };
  }, [midiData]);

  const CustomTooltip: React.FC<CustomTooltipProps> = ({
    active,
    payload,
    label,
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="recharts-tooltip-content">
          <p>
            <strong>Time:</strong> {label} ticks
          </p>
          <p>
            <strong>Notes:</strong> {payload[0]?.payload?.noteCount || 0}
          </p>
          <p>
            <strong>Avg Pitch:</strong>{" "}
            {Math.round(payload[0]?.payload?.avgPitch || 0)}
          </p>
          <p>
            <strong>Avg Velocity:</strong>{" "}
            {Math.round(payload[0]?.payload?.avgVelocity || 0)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (!midiData?.notes || midiData.notes.length === 0) {
    return (
      <div className="card piano-roll">
        <div className="piano-roll__container">
          <p>No MIDI data to display. Please upload a valid MIDI file.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card piano-roll">
      <div className="piano-roll__container">
        <div className="piano-roll__header">
          <h2>Piano Roll - {fileName}</h2>
          <div className="piano-roll__header-controls">
            <button className="btn">
              <Play size={16} />
              Play
            </button>
            <button className="btn secondary">
              <Download size={16} />
              Export
            </button>
            <button className="btn accent">
              <Settings size={16} />
              Settings
            </button>
          </div>
        </div>

        <div className="piano-roll__chart">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                type="number"
                scale="linear"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(value) =>
                  `${Math.round(value / midiData.ticksPerQuarter)}b`
                }
              />
              <YAxis
                dataKey="avgPitch"
                type="number"
                domain={[0, 127]}
                tickFormatter={(value) => {
                  const noteNames = [
                    "C",
                    "C#",
                    "D",
                    "D#",
                    "E",
                    "F",
                    "F#",
                    "G",
                    "G#",
                    "A",
                    "A#",
                    "B",
                  ];
                  const octave = Math.floor(value / 12) - 1;
                  const note = noteNames[value % 12];
                  return `${note}${octave}`;
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="noteCount"
                fill="url(#colorGradient)"
                radius={[2, 2, 0, 0]}
              />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#764ba2" stopOpacity={0.2} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {stats && (
          <div className="piano-roll__stats">
            <h3>Track Statistics</h3>
            <div className="piano-roll__stats-grid">
              <div className="piano-roll__stats-item">
                <div className="label">Total Notes</div>
                <div className="value">{stats.totalNotes.toLocaleString()}</div>
              </div>
              <div className="piano-roll__stats-item">
                <div className="label">Tracks</div>
                <div className="value">{stats.totalTracks}</div>
              </div>
              <div className="piano-roll__stats-item">
                <div className="label">Duration (Beats)</div>
                <div className="value">{stats.duration}</div>
              </div>
              <div className="piano-roll__stats-item">
                <div className="label">Avg Velocity</div>
                <div className="value">{stats.avgVelocity}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PianoRoll;
