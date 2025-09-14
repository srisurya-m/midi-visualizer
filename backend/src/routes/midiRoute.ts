import express from "express";
import multer from "multer";
import {
  analyzeMidiController,
  uploadMidiController,
} from "../controllers/midiController";

const app = express.Router();
const upload = multer({ dest: "uploads/" });

app.post("/upload-midi", upload.single("midiFile"), uploadMidiController);
app.post("/analyze-midi", analyzeMidiController);

export default app;
