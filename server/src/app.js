import "dotenv/config";
import express from "express";
import cors from "cors";

import "./config/db.js";

import employeeRoutes from "./routes/employeeRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import cashierRoutes from "./routes/cashierRoutes.js";
import inventoryRoutes from "./routes/inventory.js";
import transactionRoutes from "./routes/transactionRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// lightweight health check
app.get("/", (req, res) => res.status(200).send({ status: "ok", time: new Date().toISOString() }));

app.use("/api/employees", employeeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cashier", cashierRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/transaction", transactionRoutes);

export default app;
