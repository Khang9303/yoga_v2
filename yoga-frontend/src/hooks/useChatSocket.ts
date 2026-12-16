import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import type { ChatMessage } from "../types/chat";

const WS_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(
    /\/api\/?$/,
    "",
  ) + "/ws";

function getToken(): string | null {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("accessToken") ||
    null
  );
}

interface UseChatSocketOptions {
  enabled: boolean;
  onMessage: (msg: ChatMessage) => void;
  onReconnect?: () => void;
}

export function useChatSocket({
  enabled,
  onMessage,
  onReconnect,
}: UseChatSocketOptions) {
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const hasConnectedOnceRef = useRef(false);
  const clientRef = useRef<Client | null>(null);
  const onMessageRef = useRef(onMessage);
  const onReconnectRef = useRef(onReconnect);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    onReconnectRef.current = onReconnect;
  }, [onReconnect]);

  useEffect(() => {
    if (!enabled) {
      hasConnectedOnceRef.current = false;
      if (clientRef.current) {
        void clientRef.current.deactivate();
        clientRef.current = null;
      }
      return;
    }

    const token = getToken();
    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3500,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        const isReconnected = hasConnectedOnceRef.current;
        hasConnectedOnceRef.current = true;
        setConnected(true);
        setReconnecting(false);

        client.subscribe("/user/queue/tin-nhan", (frame) => {
          try {
            const parsed = JSON.parse(frame.body) as ChatMessage;
            onMessageRef.current(parsed);
          } catch {
            // Bỏ qua bản tin sai định dạng JSON
          }
        });

        if (isReconnected && onReconnectRef.current) {
          onReconnectRef.current();
        }
      },
      onDisconnect: (frame) => {
        console.warn(
          "[ChatSocket] Disconnected:",
          frame?.headers?.message || frame,
        );
        setConnected(false);
        if (hasConnectedOnceRef.current) {
          setReconnecting(true);
        }
      },
      onWebSocketClose: (evt) => {
        console.warn(
          "[ChatSocket] WebSocket closed:",
          evt?.code,
          evt?.reason || WS_URL,
        );
        setConnected(false);
        if (hasConnectedOnceRef.current) {
          setReconnecting(true);
        }
      },
      onStompError: (frame) => {
        console.error(
          "[ChatSocket] STOMP error:",
          frame.headers["message"],
          frame.body,
        );
        setConnected(false);
      },
    });

    void client.activate();
    clientRef.current = client;

    return () => {
      void client.deactivate();
      clientRef.current = null;
    };
  }, [enabled]);

  const publishMessage = (payload: {
    nguoiNhanId: number;
    noiDung: string;
    clientId: string;
  }) => {
    const client = clientRef.current;
    if (!client || !client.connected) {
      return false;
    }
    client.publish({
      destination: "/app/chat.gui",
      body: JSON.stringify(payload),
    });
    return true;
  };

  return {
    connected: enabled ? connected : false,
    reconnecting: enabled ? reconnecting : false,
    publishMessage,
  };
}
