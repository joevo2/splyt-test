import type { Request, Response } from "express";
import express from "express";
import crypto from "crypto";

const app = express();
const port = 80;

// for parsing application/json
app.use(express.json());

// for parsing application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

interface DriverData {
  event: { name: string; time: string };
  data: {
    driver_id: string;
    latitude: number;
    longitude: number;
    timestamp: string;
  };
}

interface Client {
  id: string;
  driver_id: string;
  response: Response;
}

let clients: Client[] = [];
let driversData: DriverData[] = [];

app.get("/", (req, res) => {
  res.json({ clients: clients.length });
});

function sendEventsToDriver(driver_id: string, payload: DriverData) {
  clients.forEach((client) => {
    if (client.driver_id === driver_id) {
      client.response.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  });
}

app.post("/event", (req, res) => {
  const payload = req.body;
  driversData.push(payload);
  sendEventsToDriver(payload?.data?.driver_id, payload);
  res.status(200).send("Event received");
});

/**
 * SSE subscribe endpoint
 * GET /drivers/:driverId?since=timestamp
 */
app.get("/event/:driver_id", (req, res) => {
  const { driver_id } = req.params;
  const { since } = req.query;

  // Set headers to keep the connection alive and tell the client we're sending event-stream data
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  // Send an initial messages
  res.write(`Connected to driver ${driver_id}\n\n`);

  const clientId = crypto.randomUUID();

  console.log(`Client ${clientId} subscribed to driver ${driver_id} events`);

  clients.push({
    id: clientId,
    driver_id,
    response: res,
  });

  req.on("close", () => {
    console.log(`${clientId} Connection closed`);
    clients = clients.filter((client) => client.id !== clientId);
    res.end();
  });
});

app.listen(port, () => {
  console.log(`SSE server listening on port ${port}`);
});
