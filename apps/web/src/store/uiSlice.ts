import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TicketFilters } from '../types';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { filters: {} as TicketFilters },
  reducers: {
    setFilters: (s, a: PayloadAction<TicketFilters>) => {
      s.filters = a.payload;
    },
  },
});

export const { setFilters } = uiSlice.actions;
export default uiSlice.reducer;