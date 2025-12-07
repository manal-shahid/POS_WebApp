import User from "../models/User.js"; // use User (customers stored here)

export async function checkCustomer(req, res) {
  const phone = req.params.phone;
  try {
    const customer = await User.findOne({ phone });
    res.json({ exists: !!customer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function createCustomer(req, res) {
  const { phone, name } = req.body;
  try {
    const existing = await User.findOne({ phone });
    if (existing) return res.status(400).json({ message: "Customer already exists" });
    const customer = new User({ phone, name });
    await customer.save();
    res.json({ message: "Customer registered", customer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
