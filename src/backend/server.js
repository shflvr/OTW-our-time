import express from "express";
import cors from "cors";
import agentRoutes from "./agentRoutes.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/agent", agentRoutes);

app.listen(PORT, () => {
  console.log(`OTWIZE backend running on http://localhost:${PORT}`);
});