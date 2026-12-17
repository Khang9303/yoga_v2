import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Alert, Button, Empty, Skeleton, Space, Typography } from "antd";
import { ArrowDownOutlined } from "@ant-design/icons";
import { DateDivider } from "./DateDivider";
import { MessageBubble } from "./MessageBubble";
import { buildMessageMetaList } from "./chatHelpers";
import type { ChatMessage } from "../../types/chat";

const { Text } = Typography;

interface MessageListProps {
  currentUserId?: number;
  peerId?: number;
  messages: ChatMessage[];
  isLoading: boolean;
  isError: boolean;
  hasMoreOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => Promise<unknown> | void;
  onRetrySend: (msg: ChatMessage) => void;
  onRetryLoad?: () => void;
  showHealthReminder?: boolean;
  healthProfileLink?: string;
  onOpenHealthProfile?: () => void;
}

function getLastMsgKey(msg?: ChatMessage): string | undefined {
  if (!msg) return undefined;
  return msg.clientId || String(msg.tinNhanId);
}

export const MessageList: React.FC<MessageListProps> = ({
  currentUserId,
  peerId,
  messages,
  isLoading,
  isError,
  hasMoreOlder,
  isLoadingOlder,
  onLoadOlder,
  onRetrySend,
  onRetryLoad,
  showHealthReminder = false,
  healthProfileLink,
  onOpenHealthProfile,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const restoringScrollRef = useRef<boolean>(false);
  const prevPeerIdRef = useRef<number | undefined>(undefined);
  const prevLastMsgKeyRef = useRef<string | undefined>(undefined);
  const hasNewBelowRef = useRef<boolean>(false);

  const [hasNewBelow, setHasNewBelow] = useState(false);

  const setNewBelowFlag = useCallback((next: boolean) => {
    if (hasNewBelowRef.current === next) return;
    hasNewBelowRef.current = next;
    setHasNewBelow(next);
  }, []);

  const isNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 90;
  }, []);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      bottomAnchorRef.current?.scrollIntoView({ behavior });
      setNewBelowFlag(false);
    },
    [setNewBelowFlag],
  );

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (restoringScrollRef.current) {
      const delta = el.scrollHeight - prevScrollHeightRef.current;
      el.scrollTop = Math.max(0, el.scrollTop + delta);
      restoringScrollRef.current = false;
      return;
    }

    const peerChanged = prevPeerIdRef.current !== peerId;
    if (peerChanged) {
      el.scrollTop = el.scrollHeight;
      return;
    }

    const lastMsg = messages[messages.length - 1];
    const lastKey = getLastMsgKey(lastMsg);
    const hasNewLastMsg = lastKey !== prevLastMsgKeyRef.current;

    if (hasNewLastMsg && lastMsg && messages.length > 0) {
      const isMine = lastMsg.nguoiGuiId === currentUserId;
      if (isMine || isNearBottom()) {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [messages, peerId, currentUserId, isNearBottom]);

  useEffect(() => {
    const peerChanged = prevPeerIdRef.current !== peerId;
    prevPeerIdRef.current = peerId;

    const lastMsg = messages[messages.length - 1];
    const lastKey = getLastMsgKey(lastMsg);
    const hasNewLastMsg = prevLastMsgKeyRef.current !== lastKey;
    prevLastMsgKeyRef.current = lastKey;

    if (peerChanged) {
      setNewBelowFlag(false);
      return;
    }

    if (hasNewLastMsg && lastMsg && messages.length > 0) {
      const isMine = lastMsg.nguoiGuiId === currentUserId;
      if (isMine || isNearBottom()) {
        setNewBelowFlag(false);
      } else {
        setNewBelowFlag(true);
      }
    }
  }, [messages, peerId, currentUserId, isNearBottom, setNewBelowFlag]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleScroll = () => {
      if (isNearBottom()) {
        setNewBelowFlag(false);
      }
      if (
        el.scrollTop <= 24 &&
        hasMoreOlder &&
        !isLoadingOlder &&
        !restoringScrollRef.current
      ) {
        prevScrollHeightRef.current = el.scrollHeight;
        restoringScrollRef.current = true;
        Promise.resolve(onLoadOlder()).catch(() => {
          restoringScrollRef.current = false;
        });
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [
    hasMoreOlder,
    isLoadingOlder,
    onLoadOlder,
    isNearBottom,
    setNewBelowFlag,
  ]);

  const metaItems = buildMessageMetaList(messages);

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        backgroundColor: "#F7F5F0",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
      }}
    >
      <div
        ref={containerRef}
        role="log"
        aria-live="polite"
        aria-label="Nội dung cuộc trò chuyện"
        style={{
          flex: 1,
          overflowY: "auto",
          overscrollBehavior: "contain",
          padding: "14px 16px 20px",
        }}
      >
        {showHealthReminder && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 12, backgroundColor: "#FFFFFF" }}
            message={
              <Space wrap size={4}>
                <Text style={{ fontSize: 12 }}>
                  Không gửi thông tin sức khỏe chi tiết qua chat, hãy dùng Hồ sơ
                  sức khỏe.
                </Text>
                {healthProfileLink && onOpenHealthProfile && (
                  <Button
                    type="link"
                    size="small"
                    style={{ padding: 0, height: "auto", fontSize: 12 }}
                    onClick={onOpenHealthProfile}
                  >
                    Mở Hồ sơ sức khỏe
                  </Button>
                )}
              </Space>
            }
          />
        )}

        {hasMoreOlder && (
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <Button
              size="small"
              loading={isLoadingOlder}
              onClick={() => {
                if (containerRef.current) {
                  prevScrollHeightRef.current =
                    containerRef.current.scrollHeight;
                  restoringScrollRef.current = true;
                }
                Promise.resolve(onLoadOlder()).catch(() => {
                  restoringScrollRef.current = false;
                });
              }}
            >
              Tải tin nhắn cũ hơn
            </Button>
          </div>
        )}

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được lịch sử tin nhắn"
            action={
              onRetryLoad ? (
                <Button size="small" onClick={onRetryLoad}>
                  Thử lại
                </Button>
              ) : undefined
            }
          />
        ) : isLoading ? (
          <div style={{ padding: 8 }}>
            <Skeleton active paragraph={{ rows: 4 }} />
          </div>
        ) : metaItems.length === 0 ? (
          <div style={{ paddingTop: 48 }}>
            <Empty description="Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên!" />
          </div>
        ) : (
          metaItems.map(
            ({ message, showDateDivider, dateLabel, isGroupEnd }) => (
              <React.Fragment key={message.clientId || message.tinNhanId}>
                {showDateDivider && <DateDivider label={dateLabel} />}
                <MessageBubble
                  message={message}
                  isMine={message.nguoiGuiId === currentUserId}
                  isGroupEnd={isGroupEnd}
                  onRetry={onRetrySend}
                />
              </React.Fragment>
            ),
          )
        )}

        <div ref={bottomAnchorRef} />
      </div>

      {hasNewBelow && (
        <Button
          type="primary"
          size="small"
          icon={<ArrowDownOutlined />}
          onClick={() => scrollToBottom("smooth")}
          style={{
            position: "absolute",
            right: 16,
            bottom: 12,
            borderRadius: 999,
            boxShadow: "0 4px 12px rgba(43, 58, 54, 0.18)",
            backgroundColor: "#D9885B",
            borderColor: "#D9885B",
            color: "#2B3A36",
            fontWeight: 600,
          }}
        >
          Tin mới
        </Button>
      )}
    </div>
  );
};
