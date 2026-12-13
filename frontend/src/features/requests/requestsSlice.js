import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../app/api";
export const fetchRequests = createAsyncThunk("requests/fetch", async () => (await api.get("/requests")).data);
export const addRequest = createAsyncThunk("requests/add", async (data) => (await api.post("/requests", data)).data);
export const editRequest = createAsyncThunk("requests/edit", async ({ id, ...data }) => (await api.put(`/requests/${id}`, data)).data);
export const removeRequest = createAsyncThunk("requests/remove", async (id) => { await api.delete(`/requests/${id}`); return id; });
const slice = createSlice({
  name: "requests", initialState: { items: [], loading: false, error: null }, reducers: {},
  extraReducers: b => {
    b.addCase(fetchRequests.pending, s => { s.loading = true; })
      .addCase(fetchRequests.fulfilled, (s,a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchRequests.rejected, (s,a) => { s.loading = false; s.error = a.error.message; })
      .addCase(addRequest.fulfilled, (s,a) => { s.items.unshift(a.payload.request || a.payload); })
      .addCase(editRequest.fulfilled, (s,a) => { s.items = s.items.map(x => x._id === a.payload._id ? a.payload : x); })
      .addCase(removeRequest.fulfilled, (s,a) => { s.items = s.items.filter(x => x._id !== a.payload); });
  }
});
export default slice.reducer;
