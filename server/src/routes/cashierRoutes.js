import express from "express";
import { checkCustomer, createCustomer } from "../controllers/cashierController.js";

const router = express.Router();

router.get("/customer/:phone", checkCustomer);
router.post("/customer", createCustomer);

export default router;
