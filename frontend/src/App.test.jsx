import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("shows demo data and blocks saving when the API is down", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  render(<App />);
  expect(await screen.findByText(/Demo data/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Save" }).disabled).toBe(true);
  expect(screen.getByText("60 stock lines")).toBeTruthy();
});

test("filters to low stock only", async () => {
  const rows = [
    { zone: "ZN-NORTH", branch: "NRT-01", sku: "SKU-1001", name: "Tape", quantity: 10, lowStock: true },
    { zone: "ZN-NORTH", branch: "NRT-01", sku: "SKU-1002", name: "Labels", quantity: 90, lowStock: false },
  ];
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => rows }));
  render(<App />);
  expect(await screen.findByText("2 stock lines")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Low stock only"));
  expect(screen.getByText("1 stock lines")).toBeTruthy();
});