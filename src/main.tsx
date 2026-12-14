import { StrictMode } from 'react'
import { createRoot } from "react-dom/client";
import App from './App.tsx'
import Providers from "./hooks/Providers.tsx";
import DataProvider from "./Context/DataProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Providers>
      <DataProvider>
        <App />
      </DataProvider>
    </Providers>
  </StrictMode>
);
