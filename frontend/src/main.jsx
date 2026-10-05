import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ThemeProvider } from "./hooks/ThemeContext.jsx";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";
import { SnackbarProvider } from "./context/SnackbarContext.jsx";
import AuthGate from "./components/Auth/AuthGate.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <SnackbarProvider>
          <Provider store={store}>
            <AuthGate>
              <App />
            </AuthGate>
          </Provider>
        </SnackbarProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
);
