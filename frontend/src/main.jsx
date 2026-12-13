import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles.css";
import App from "./App";
import { store, persistor } from "./app/store";
import { PersistGate } from "redux-persist/integration/react";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><Provider store={store}><PersistGate loading={<div className="auth-page">Loading LifeDrop...</div>} persistor={persistor}><App/></PersistGate></Provider></React.StrictMode>
);
