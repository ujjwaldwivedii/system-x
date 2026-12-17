const API = "http://localhost:3000/api";
const ZONES = ["ZN-NORTH", "ZN-CENTRAL", "ZN-SOUTH"];
const BRANCHES = ["NRT-01", "NRT-02", "CEN-01", "CEN-02", "STH-01", "STH-02"];
const PRODUCTS = ["Packing Tape", "Shipping Labels", "Cardboard Box M", "Cardboard Box L", "Bubble Wrap Roll",
  "Barcode Scanner", "Thermal Printer", "Pallet Wrap", "Safety Gloves", "Hi-Vis Vest"];

export const demoRows = BRANCHES.flatMap((branch, b) =>
  PRODUCTS.map((name, p) => {
    const quantity = 20 + (((b + 1) * 37 + (p + 1) * 91) % 180);
    return { zone: ZONES[Math.floor(b / 2)], branch, sku: `SKU-${1001 + p}`, name, quantity, lowStock: quantity < 60 };
  })
);

export async function getInventory() {
  const res = await fetch(`${API}/inventory`);
  if (!res.ok) throw new Error("Could not load inventory");
  return res.json();
}

export async function sendBatch(update) {
  const res = await fetch(`${API}/inventory/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ batchId: `web-${crypto.randomUUID()}`, updates: [update] }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.details?.join(", ") || "Update failed");
  return body;
}