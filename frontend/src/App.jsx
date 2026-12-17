import { useCallback, useEffect, useState } from "react";
import { demoRows, getInventory, sendBatch } from "./api.js";

export default function App() {
  const [rows, setRows] = useState([]);
  const [demo, setDemo] = useState(false);
  const [zone, setZone] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ branch: "NRT-01", sku: "SKU-1001", delta: "5", reason: "delivery" });

  const load = useCallback(async () => {
    try {
      setRows(await getInventory());
      setDemo(false);
    } catch {
      setRows(demoRows);
      setDemo(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(event) {
    event.preventDefault();
    try {
      await sendBatch({ ...form, delta: Number(form.delta) });
      setMessage("Stock updated.");
      await load();
    } catch (error) {
      setMessage(`Not saved: ${error.message}`);
    }
  }

  const zones = [...new Set(rows.map((r) => r.zone))];
  const visible = rows.filter((r) => (!zone || r.zone === zone) && (!lowOnly || r.lowStock));
  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const unique = (field) => [...new Set(rows.map((r) => r[field]))];

  return (
    <main>
      <h1>System X Inventory</h1>
      {demo && <p className="notice">Demo data: the API is not reachable, so changes are turned off.</p>}

      <section className="cards" aria-label="Zone summary">
        {zones.map((z) => {
          const inZone = rows.filter((r) => r.zone === z);
          return (
            <article key={z}>
              <h2>{z}</h2>
              <p>{inZone.reduce((sum, r) => sum + r.quantity, 0)} units</p>
              <p>{inZone.filter((r) => r.lowStock).length} low stock</p>
            </article>
          );
        })}
      </section>

      <form onSubmit={submit} aria-label="Change stock">
        <label>Branch
          <select value={form.branch} onChange={change("branch")}>
            {unique("branch").map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <label>Product
          <select value={form.sku} onChange={change("sku")}>
            {unique("sku").map((v) => <option key={v} value={v}>{rows.find((r) => r.sku === v).name}</option>)}
          </select>
        </label>
        <label>Change (+ or -)
          <input type="number" required value={form.delta} onChange={change("delta")} />
        </label>
        <label>Reason
          <select value={form.reason} onChange={change("reason")}>
            {["delivery", "sale", "adjustment", "transfer", "damage"].map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <button disabled={demo}>Save</button>
      </form>
      <p role="status">{message}</p>

      <div className="filters">
        <label>Zone
          <select value={zone} onChange={(e) => setZone(e.target.value)}>
            <option value="">All zones</option>
            {zones.map((z) => <option key={z}>{z}</option>)}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      <div className="table-wrap">
        <table>
          <caption>{visible.length} stock lines</caption>
          <thead>
            <tr><th scope="col">Branch</th><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.branch + r.sku} className={r.lowStock ? "low" : ""}>
                <td>{r.branch}</td><td>{r.name}</td><td>{r.quantity}</td><td>{r.lowStock ? "Low" : "OK"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}