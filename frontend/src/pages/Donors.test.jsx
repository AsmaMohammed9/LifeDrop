import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Donors from "./Donors";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import donorsReducer from "../features/donors/donorsSlice";
import requestsReducer from "../features/requests/requestsSlice";
import inventoryReducer from "../features/inventory/inventorySlice";
import authReducer from "../features/auth/authSlice";

vi.mock("../app/api", () => ({ default: {
  get: vi.fn((url) => Promise.resolve({ data: url === "/hospitals" ? [{ _id:"hospital-1", name:"Nizwa Hospital", city:"Nizwa", latitude:22.9, longitude:57.5 }] : [] })),
  post:vi.fn(), put:vi.fn(), delete:vi.fn()
} }));
function renderPage() {
  const store = configureStore({ reducer:{ donors:donorsReducer, requests:requestsReducer, inventory:inventoryReducer, auth:authReducer },
    preloadedState:{ auth:{ token:"test", user:{ role:"admin", name:"Admin" }, loading:false, error:null } } });
  return render(<Provider store={store}><MemoryRouter><Donors/></MemoryRouter></Provider>);
}
describe("Donors page", () => {
  it("renders donor management heading", () => {
    renderPage();
    expect(screen.getByRole("heading", { name:"Donor Management" })).toBeInTheDocument();
  });
  it("opens the add donor form", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name:/add donor/i }));
    expect(screen.getByRole("dialog", { name:"Add new donor" })).toBeInTheDocument();
  });
  it("loads the fixed hospital list for donor assignment", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name:/add donor/i }));
    expect(await screen.findByRole("option", { name:"Nizwa Hospital — Nizwa" })).toBeInTheDocument();
  });
});
