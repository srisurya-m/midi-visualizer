import cors from "cors";
import { config } from "dotenv";
import express from "express";
import { connectDB } from "./utils/features";

//importing routes
import midiRoute from "./routes/midiRoute";

config({
  path: "./.env",
});

const port = process.env.PORT || 4000;
const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());

connectDB(process.env.MONGO_URI as string);

app.get("/", (req, res) => {
  res.send("API working with /api/v1");
});

//using routes
app.use("/api/v1/midi", midiRoute);

app.listen(port, () => {
  console.log(`server is running on http://localhost:${port}`);
});
