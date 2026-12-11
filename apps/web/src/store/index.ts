import { configureStore } from '@reduxjs/toolkit';
import { ticketsApi } from '../api/api';
import auth, { persist } from './authSlice';
import ui from './uiSlice';

export const store = configureStore({
  reducer: { auth, ui, [ticketsApi.reducerPath]: ticketsApi.reducer },
  middleware: (getDefault) => getDefault().concat(ticketsApi.middleware),
});

store.subscribe(() => persist(store.getState().auth)); // auth badle toh localStorage sync

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;