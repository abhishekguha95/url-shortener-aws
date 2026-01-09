import express from "express";
import pinoHttp from "pino-http";
import routes from "./routes";

export const app = express();

app.use(express.json());
app.use(pinoHttp());

app.use("/api", routes);

app.get("/health", (_, res) => res.json({ status: "ok" }));
