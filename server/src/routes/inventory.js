import express from "express";
import Inventory from "../models/Inventory.js";

const router = express.Router();

// Get all inventory items
router.get("/", async (req, res) => {
  try {
    const items = await Inventory.find({});
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch inventory" });
  }
});

// Get single inventory item by ID
router.get("/:id", async (req, res) => {
  try {
    // ensure numeric comparison if itemID is stored as number
    const id = isNaN(Number(req.params.id)) ? req.params.id : Number(req.params.id);
    const item = await Inventory.findOne({ itemID: id });
    if (!item) return res.json({ exists: false });
    res.json({ exists: true, name: item.itemName || item.name, price: item.price, amount: item.amount || item.quantity });
  } catch (err) {
    res.status(500).json({ exists: false });
  }
});

// Update inventory after transaction
router.post("/update", async (req, res) => {
  const { transactionItems, type } = req.body; // type: "Sale" | "Rental" | "Return"
  try {
    for (let tItem of transactionItems) {
      const item = await Inventory.findOne({ itemID: tItem.itemID });
      if (!item) continue;

      if (type === "Sale" || type === "Rental") item.amount = (item.amount || item.quantity) - tItem.amount;
      if (type === "Return") item.amount = (item.amount || item.quantity) + tItem.amount;

      await item.save();
    }
    res.json({ message: "Inventory updated" });
  } catch (err) {
    res.status(500).json({ message: "Inventory update failed" });
  }
});

export default router;
