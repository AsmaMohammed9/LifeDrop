import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../app/api";
export const fetchDonors = createAsyncThunk("donors/fetch", async () => (await api.get("/donors")).data);
export const addDonor = createAsyncThunk("donors/add", async (data) => (await api.post("/donors", data)).data);
export const editDonor = createAsyncThunk("donors/edit", async ({ id, ...data }) => (await api.put(`/donors/${id}`, data)).data);
export const removeDonor = createAsyncThunk("donors/remove", async (id) => { await api.delete(`/donors/${id}`); return id; });
const slice = createSlice({
  name: "donors", initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: b => {
    b.addCase(fetchDonors.pending, s => { s.loading = true; s.error = null; })
      .addCase(fetchDonors.fulfilled, (s,a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchDonors.rejected, (s,a) => { s.loading = false; s.error = a.error.message; })
      .addCase(addDonor.fulfilled, (s,a) => { s.items.unshift(a.payload); })
      .addCase(editDonor.fulfilled, (s,a) => { s.items = s.items.map(x => x._id === a.payload._id ? a.payload : x); })
      .addCase(removeDonor.fulfilled, (s,a) => { s.items = s.items.filter(x => x._id !== a.payload); });
  }
});
export default slice.reducer;
