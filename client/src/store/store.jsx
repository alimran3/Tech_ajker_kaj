import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import sectionReducer from './slices/sectionSlice';
import contentReducer from './slices/contentSlice';
import announcementReducer from './slices/announcementSlice';
import messageReducer from './slices/messageSlice';
import quizReducer from './slices/quizSlice';
import gamificationReducer from './slices/gamificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    sections: sectionReducer,
    content: contentReducer,
    announcements: announcementReducer,
    messages: messageReducer,
    quiz: quizReducer,
    gamification: gamificationReducer
  }
});