import React from "react";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ChatPage } from "../shared/ChatPage";

export const TrainerChatPage: React.FC = () => {
  usePageTitle("Tin nhắn - Yoga Studio");
  return <ChatPage />;
};
