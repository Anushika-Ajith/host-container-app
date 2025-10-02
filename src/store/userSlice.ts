import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "./store";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

export interface UserState {
  currentUser: User | null;
  users: User[];
}

const initialState: UserState = {
  currentUser: null,
  users: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {

    login: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;


      if (!state.users.find((u) => u.id === action.payload.id)) {
        state.users.push(action.payload);
      }
    },


    logout: (state) => {
      state.currentUser = null;
    },


    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
    },


    addUser: (state, action: PayloadAction<User>) => {
      if (!state.users.find((u) => u.id === action.payload.id)) {
        state.users.push(action.payload);
      }
    },
  },
});

export const { login, logout, setUsers, addUser } = userSlice.actions;

export const selectCurrentUser = (state: RootState) => state.user.currentUser;
export const selectUsers = (state: RootState) => state.user.users;
export default userSlice.reducer;
