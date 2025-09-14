import React, { useState } from "react";
import { Brain, Music2, Zap } from "lucide-react";
import FileUpload from "../components/FileUpload";
import PianoRoll from "../components/PianoRoll";
import Loader from "../components/Loader";
import axios from "axios";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Label,
  Legend,
} from "recharts";

interface MidiData {
  notes: any[];
  tracks: any[];
  ticksPerQuarter: number;
  tempos: any[];
  rawEvents: any[];
}

// export interface AIAnalysis {
//   key: string;
//   scale: string;
//   tempo: number;
//   instruments: string[];
//   chordProgressions: string[];
//   summary: string;

//   // new fields for charts
//   tempoSeries: { time: number; bpm: number }[];
//   trackDensity: { instrument: string; notes: number }[];
//   instrumentUsage: { name: string; value: number }[];
//   dynamics: { velocity: number; count: number }[];
// }

export interface AIAnalysis {
  key: string;
  scale: string;
  tempo: number;
  instruments: string[];
  chordProgressions: string[];
  summary: string;

  // existing chart data
  tempoSeries: { time: number; bpm: number }[];
  trackDensity: { instrument: string; notes: number }[];
  instrumentUsage: { name: string; value: number }[];
  dynamics: { velocity: number; count: number }[];

  // new chart data
  dynamicsSummary?: {
    minVelocity: number;
    maxVelocity: number;
    dynamicRange: number;
  };
  octaveDistribution?: { octave: string; count: number }[];
}

const Home: React.FC = () => {
  const [midiData, setMidiData] = useState<MidiData | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [aiAnalysis, setAIAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileUpload = async (file: File, data: MidiData) => {
    setMidiData(data);
    setFileName(file.name);

    setIsAnalyzing(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER}/api/v1/midi/analyze-midi`,
        {
          midiData: data,
        }
      );
      setAIAnalysis(response.data);
    } catch (error) {
      console.error("AI analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="home">
      <section className="home__hero">
        <div className="container">
          <h1>MIDI Studio</h1>
          <p>Advanced MIDI visualization and analysis powered by AI.</p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
            <button className="btn">
              <Music2 size={18} /> Get Started
            </button>
            <button className="btn secondary">
              <Zap size={18} /> View Demo
            </button>
          </div>
        </div>
      </section>

      <main className="container">
        <div className={`home__content ${midiData ? "with-data" : ""}`}>
          <div>
            <FileUpload
              onFileUpload={handleFileUpload}
              isLoading={isAnalyzing}
            />

            {midiData && <PianoRoll midiData={midiData} fileName={fileName} />}

            {aiAnalysis && (
              <div className="home__ai-analysis">
                <h3>
                  <Brain size={20} /> AI Analysis
                </h3>
                <div className="home__ai-analysis-content">
                  <div className="analysis-item">
                    <div className="label">Key & Scale</div>
                    <div className="value">
                      {aiAnalysis.key} {aiAnalysis.scale}
                    </div>
                  </div>
                  <div className="analysis-item">
                    <div className="label">Tempo</div>
                    <div className="value">{aiAnalysis.tempo} BPM</div>
                  </div>
                  <div className="analysis-item">
                    <div className="label">Instruments</div>
                    <div className="value">
                      {aiAnalysis.instruments.join(", ")}
                    </div>
                  </div>
                  <div className="analysis-item">
                    <div className="label">Chord Progressions</div>
                    <div className="value">
                      {aiAnalysis.chordProgressions.join(" → ")}
                    </div>
                  </div>
                  <div className="analysis-item">
                    <div className="label">Summary</div>
                    <div className="value">{aiAnalysis.summary}</div>
                  </div>
                </div>

                {/* Graphs */}
                {aiAnalysis.tempoSeries.length > 0 && (
                  <div className="chart-block">
                    <h4>Tempo Stability</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={aiAnalysis.tempoSeries}>
                        <XAxis dataKey="time">
                          <Label
                            value="Time (ticks)"
                            offset={-5}
                            position="insideBottom"
                          />
                        </XAxis>
                        <YAxis>
                          <Label
                            value="BPM"
                            angle={-90}
                            position="insideLeft"
                            style={{ textAnchor: "middle" }}
                          />
                        </YAxis>
                        <Tooltip />
                        <Line type="monotone" dataKey="bpm" stroke="#6c5ce7" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {aiAnalysis.octaveDistribution &&
                  aiAnalysis.octaveDistribution.length > 0 && (
                    <div className="chart-block">
                      <h4>Octave Distribution</h4>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={aiAnalysis.octaveDistribution}>
                          <XAxis dataKey="octave">
                            <Label
                              value="Octave"
                              offset={-5}
                              position="insideBottom"
                            />
                          </XAxis>
                          <YAxis>
                            <Label
                              value="Number of Notes"
                              angle={-90}
                              position="insideLeft"
                              style={{ textAnchor: "middle" }}
                            />
                          </YAxis>
                          <Tooltip />
                          <Bar dataKey="count" fill="#ffeaa7" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                {aiAnalysis.trackDensity.length > 0 && (
                  <div className="chart-block">
                    <h4>Track Density</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={aiAnalysis.trackDensity}>
                        <XAxis dataKey="instrument">
                          <Label
                            value="Instrument"
                            offset={-5}
                            position="insideBottom"
                          />
                        </XAxis>
                        <YAxis>
                          <Label
                            value="Number of Notes"
                            angle={-90}
                            position="insideLeft"
                            style={{ textAnchor: "middle" }}
                          />
                        </YAxis>
                        <Tooltip />
                        <Bar dataKey="notes" fill="#a29bfe" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {aiAnalysis.instrumentUsage.length > 0 && (
                  <div className="chart-block">
                    <h4>Instrument Usage</h4>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={aiAnalysis.instrumentUsage}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {aiAnalysis.instrumentUsage.map((_, i) => (
                            <Cell
                              key={i}
                              fill={
                                ["#6c5ce7", "#00cec9", "#fd79a8", "#ffeaa7"][
                                  i % 4
                                ]
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {aiAnalysis.dynamics.length > 0 && (
                  <div className="chart-block">
                    <h4>Dynamics (Velocity Distribution)</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={aiAnalysis.dynamics}>
                        <XAxis dataKey="velocity">
                          <Label
                            value="Velocity (0–127)"
                            offset={-5}
                            position="insideBottom"
                          />
                        </XAxis>
                        <YAxis>
                          <Label
                            value="Count"
                            angle={-90}
                            position="insideLeft"
                            style={{ textAnchor: "middle" }}
                          />
                        </YAxis>
                        <Tooltip />
                        <Bar dataKey="count" fill="#55efc4" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {aiAnalysis.dynamicsSummary && (
                  <div className="chart-block bg-white shadow-md rounded-lg p-4 w-full max-w-sm mx-auto my-4 border border-gray-200">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Dynamic Range
                    </h4>
                    <p className="text-gray-700 text-sm">
                      <span className="font-medium">Min:</span>{" "}
                      {aiAnalysis.dynamicsSummary.minVelocity} &nbsp;|&nbsp;
                      <span className="font-medium">Max:</span>{" "}
                      {aiAnalysis.dynamicsSummary.maxVelocity} &nbsp;|&nbsp;
                      <span className="font-medium">Range:</span>{" "}
                      {aiAnalysis.dynamicsSummary.dynamicRange}
                    </p>
                  </div>
                )}
              </div>
            )}

            {isAnalyzing && (
              <div className="card">
                <Loader text="Analyzing MIDI with AI..." />
              </div>
            )}
          </div>

          {midiData && (
            <div className="home__json-viewer">
              <h3>Raw MIDI Events</h3>
              <pre>
                {JSON.stringify(
                  midiData.rawEvents?.slice(0, 20) || [],
                  null,
                  2
                )}
                {midiData.rawEvents &&
                  midiData.rawEvents.length > 20 &&
                  "\n... and more"}
              </pre>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Home;
