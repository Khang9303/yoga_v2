import React from "react";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ChatPage } from "../shared/ChatPage";

export const StudentChatPage: React.FC = () => {
  usePageTitle("Tin nhắn - Yoga Studio");
  return <ChatPage />;
};
