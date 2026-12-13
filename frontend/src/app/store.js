import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import donorsReducer from "../features/donors/donorsSlice";
import requestsReducer from "../features/requests/requestsSlice";
import inventoryReducer from "../features/inventory/inventorySlice";
import authReducer from "../features/auth/authSlice";

const rootReducer = combineReducers({ donors: donorsReducer, requests: requestsReducer, inventory: inventoryReducer, auth: authReducer });
const persistConfig = { key: "lifedrop-root", version: 1, storage, whitelist: ["auth", "donors", "requests", "inventory"] };
const persistedReducer = persistReducer(persistConfig, rootReducer);
export const store = configureStore({ reducer: persistedReducer, middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck: false }) });
export const persistor = persistStore(store);
