import React, { useEffect, useRef, useState } from "react";
import { Button, Input, Typography } from "antd";
import { SendOutlined } from "@ant-design/icons";

const { Text } = Typography;
const MAX_LENGTH = 2000;
const SHOW_COUNTER_THRESHOLD = 1800;

interface ComposerProps {
  disabled?: boolean;
  placeholder?: string;
  autoFocusKey?: string | number;
  onSend: (text: string) => Promise<void> | void;
}

export const Composer: React.FC<ComposerProps> = ({
  disabled = false,
  placeholder = "Nhập nội dung tin nhắn...",
  autoFocusKey,
  onSend,
}) => {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!disabled && autoFocusKey !== undefined) {
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  }, [disabled, autoFocusKey]);

  const trimmedLength = value.trim().length;
  const isOverLimit = value.length > MAX_LENGTH;
  const canSend = !disabled && !submitting && trimmedLength > 0 && !isOverLimit;

  const triggerSend = async () => {
    if (!canSend) return;
    const textToSend = value.trim();
    setValue("");
    setSubmitting(true);
    try {
      await onSend(textToSend);
    } finally {
      setSubmitting(false);
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  };

  return (
    <div
      style={{
        padding: "10px 14px calc(10px + env(safe-area-inset-bottom, 0px))",
        borderTop: "1px solid #E4E1D8",
        backgroundColor: "#FFFFFF",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        <Input.TextArea
          ref={(instance) => {
            textareaRef.current = instance?.resizableTextArea?.textArea ?? null;
          }}
          aria-label="Nội dung tin nhắn"
          placeholder={placeholder}
          value={value}
          disabled={disabled || submitting}
          autoSize={{ minRows: 1, maxRows: 5 }}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ flex: 1, resize: "none" }}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          disabled={!canSend}
          loading={submitting}
          onClick={triggerSend}
          style={{ flexShrink: 0 }}
        >
          Gửi
        </Button>
      </div>

      {value.length >= SHOW_COUNTER_THRESHOLD && (
        <div
          style={{
            marginTop: 4,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: isOverLimit ? "#C8453B" : "#5E6E69",
              fontWeight: isOverLimit ? 600 : 400,
            }}
          >
            {value.length}/{MAX_LENGTH} ký tự
          </Text>
        </div>
      )}
    </div>
  );
};
