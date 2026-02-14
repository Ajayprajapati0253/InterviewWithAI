import "dotenv/config";
import { createServer } from "http";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import routes from "./routes/index.js";
import { initSocket } from "./socket/index.js";

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.get("/", (_req, res) => {
  res.json({ message: "InterviewAI API" });
});

await connectDB();

initSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
