import React from "react";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ChatBoxPanel } from "../../components/ChatBoxPanel";

export const StudentChatPage: React.FC = () => {
  usePageTitle("Tin nhắn - Yoga Studio");
  return <ChatBoxPanel />;
};
