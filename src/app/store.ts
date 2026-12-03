import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import watchlistReducer from "../features/watchlist/watchlistSlice";
import alertsReducer from "../features/alerts/alertsSlice";
import { cryptoApi } from "../services/cryptoApi";

export const store = configureStore({
  reducer: {
    watchlist: watchlistReducer,
    alerts: alertsReducer,
    [cryptoApi.reducerPath]: cryptoApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(cryptoApi.middleware),
});

setupListeners(store.dispatch);

store.subscribe(() => {
  try {
    const state = store.getState();

    localStorage.setItem(
      "crypto-watchlist",
      JSON.stringify(state.watchlist.coinIds)
    );

    localStorage.setItem(
      "crypto-price-alerts",
      JSON.stringify(state.alerts.alerts)
    );
  } catch (error) {
    console.error("Unable to save application data:", error);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;