import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PluginRoute {
  path: string;
  component: string;
  permissions?: string[];
  navLabel?: string;
  exact?: boolean;
}

export interface PluginMeta {
  name: string;
  remoteName: string; 
  routes: PluginRoute[];
}

export interface PluginState {
  items: PluginMeta[];
}

const initialState: PluginState = { items: [] };

const pluginSlice = createSlice({
  name: "plugins",
  initialState,
  reducers: {
    registerPlugin(state, action: PayloadAction<PluginMeta>) {
      // replace existing plugin with same remoteName
      state.items = state.items.filter(p => p.remoteName !== action.payload.remoteName);
      state.items.push(action.payload);
    },
    unregisterPlugin(state, action: PayloadAction<{ remoteName: string }>) {
      state.items = state.items.filter(p => p.remoteName !== action.payload.remoteName);
    },
    setPlugins(state, action: PayloadAction<PluginMeta[]>) {
      state.items = action.payload;
    },
  },
});

export const { registerPlugin, unregisterPlugin, setPlugins } = pluginSlice.actions;
export default pluginSlice.reducer;
