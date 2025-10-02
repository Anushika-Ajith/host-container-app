import { configureStore, combineReducers, Reducer, AnyAction } from "@reduxjs/toolkit";
import userReducer, { UserState } from "./userSlice";
import pluginsReducer, { PluginState } from "./pluginSlice";

const asyncReducers: Record<string, Reducer<any, AnyAction>> = {};

// Factory that builds root reducer
const createRootReducer = () =>
  combineReducers({
    user: userReducer,
    plugins: pluginsReducer,
    ...asyncReducers,
  });

// Initial store
export const store = configureStore({
  reducer: createRootReducer(),
});

// Function to inject a reducer at runtime
export function injectReducer<Key extends string>(
  key: Key,
  reducer: Reducer<any, AnyAction>
) {
  if (!asyncReducers[key]) {
    asyncReducers[key] = reducer;
    store.replaceReducer(createRootReducer());
  }
}

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
