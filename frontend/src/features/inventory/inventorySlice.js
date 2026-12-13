import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../app/api";
export const fetchInventory = createAsyncThunk("inventory/fetch", async () => (await api.get("/inventory")).data);
export const saveInventory = createAsyncThunk("inventory/save", async (data) => (await api.put("/inventory", data)).data);
const slice = createSlice({
  name: "inventory", initialState: { items: [], loading: false, error: null }, reducers: {},
  extraReducers: b => {
    b.addCase(fetchInventory.pending, s => { s.loading = true; })
      .addCase(fetchInventory.fulfilled, (s,a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchInventory.rejected, (s,a) => { s.loading = false; s.error = a.error.message; })
      .addCase(saveInventory.fulfilled, (s,a) => {
        const i = s.items.findIndex(x => x.bloodGroup === a.payload.bloodGroup);
        if (i < 0) s.items.push(a.payload); else s.items[i] = a.payload;
      });
  }
});
export default slice.reducer;
