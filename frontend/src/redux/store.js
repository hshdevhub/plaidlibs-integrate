import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import inputsReducer from './slices/inputsSlice';
import plaidmagenReducer from './slices/plaidmagenSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    inputs: inputsReducer,
    plaidmagen: plaidmagenReducer
  },
});
