import type {
  ConversationRequest,
  ConversationResponse,
  MessageResponse,
  NormalizedMessageResponse,
  ChatImageDto,
} from "../../types/conversation";

import * as SignalR from "@microsoft/signalr";
import { MessagePackHubProtocol } from "@microsoft/signalr-protocol-msgpack";
import { api, ApiResponse } from "../config/apiCall";
import { getSignedDownloadUrl } from "../supabase/supabase";

const BASE_URL = import.meta.env.VITE_DOMAIN;
const RAW_CHAT_HUB_URL = import.meta.env.VITE_HUB;
const isDevelopment = import.meta.env.MODE === "development";

const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

interface ConversationNotificationPayload {
  conversationId: string;
}

if (isDevelopment) {
  console.debug("🐛 Chat DEBUG: Environment Variables:");
  console.debug("🐛 EXPO_PUBLIC_API_URL:", BASE_URL);
  console.debug("🐛 EXPO_PUBLIC_CHAT_HUB_URL:", RAW_CHAT_HUB_URL);
}

export class ChatService {
  private messageHandler?: (
    message: MessageResponse | NormalizedMessageResponse
  ) => void;
  private lastReadHandler?: (message: NormalizedMessageResponse) => void;
  private hubConnection: SignalR.HubConnection | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private isConnecting = false;
  // track which conversation we're currently joined to (if any)
  private currentConversationId?: string | null = null;
  private imageUrlCache = new Map<string, string>();
  private conversationNotificationHandler?: (
    notification: ConversationNotificationPayload
  ) => void;

  private ensureConnection(): SignalR.HubConnection {
    if (
      !this.hubConnection ||
      this.hubConnection.state !== SignalR.HubConnectionState.Connected
    ) {
      throw new Error("SignalR connection is not established");
    }

    return this.hubConnection;
  }

  private getImageCacheKey(bucket: string, key: string): string {
    return `${bucket}:${key}`;
  }

  private normalizeMessageKind(
    kind: MessageResponse["kind"] | undefined
  ): 0 | 1 {
    if (typeof kind === "number") {
      return kind === 0 ? 0 : 1;
    }

    if (typeof kind === "string") {
      const numeric = Number(kind);
      if (!Number.isNaN(numeric)) {
        return numeric === 0 ? 0 : 1;
      }

      const normalized = kind.trim().toLowerCase();
      if (
        normalized === "image" ||
        normalized === "imagemessage" ||
        normalized === "image_message" ||
        normalized === "image-message"
      ) {
        return 1;
      }

      if (
        normalized === "text" ||
        normalized === "textmessage" ||
        normalized === "text_message" ||
        normalized === "text-message"
      ) {
        return 0;
      }
    }

    return 0;
  }

  private normalizeImageDto(
    image: any,
    messageContext?: any
  ): ChatImageDto | null {
    if (
      !image &&
      messageContext?.image &&
      typeof messageContext.image === "string"
    ) {
      try {
        image = JSON.parse(messageContext.image);
      } catch {
        // ignore parse errors
      }
    }

    if (typeof image === "string") {
      image = { key: image };
    }

    const fallbackBucketCandidates = [
      image?.bucket,
      image?.Bucket,
      messageContext?.imageBucket,
      messageContext?.ImageBucket,
      messageContext?.bucket,
      messageContext?.Bucket,
    ].filter(Boolean);
    const fallbackKeyCandidates = [
      image?.key,
      image?.Key,
      messageContext?.imageKey,
      messageContext?.ImageKey,
      messageContext?.key,
      messageContext?.Key,
    ].filter(Boolean);

    let bucket = (fallbackBucketCandidates[0] as string | undefined) ?? null;
    let key = (fallbackKeyCandidates[0] as string | undefined) ?? null;

    if (!key && typeof image?.path === "string") {
      key = image.path;
    }
    if (!key && typeof messageContext?.content === "string") {
      key = messageContext.content;
    }

    if (!bucket || !key) {
      return null;
    }

    const width =
      Number(image?.width ?? image?.Width ?? messageContext?.imageWidth ?? 0) ||
      0;
    const height =
      Number(
        image?.height ?? image?.Height ?? messageContext?.imageHeight ?? 0
      ) || 0;
    const sizeBytes =
      Number(
        image?.sizeBytes ??
          image?.SizeBytes ??
          image?.size ??
          messageContext?.imageSizeBytes ??
          0
      ) || 0;
    const mimeType =
      image?.mimeType ??
      image?.MimeType ??
      messageContext?.imageMimeType ??
      "image/jpeg";

    return {
      bucket,
      key,
      width,
      height,
      sizeBytes,
      mimeType,
    };
  }

  private normalizeMessage(
    message: MessageResponse | NormalizedMessageResponse | any
  ): NormalizedMessageResponse {
    if (!message) {
      throw new Error("Invalid message payload received from chat hub");
    }

    const rawSentAt = message.sentAt ?? message.SentAt ?? null;
    let sentAt = "";
    if (rawSentAt instanceof Date) {
      sentAt = rawSentAt.toISOString();
    } else if (typeof rawSentAt === "number") {
      sentAt = new Date(rawSentAt).toISOString();
    } else if (typeof rawSentAt === "string") {
      sentAt = rawSentAt;
    } else if (rawSentAt) {
      sentAt = String(rawSentAt);
    }

    const normalizedImage = this.normalizeImageDto(
      message.image ?? message.Image ?? null,
      message
    );
    const normalizedKind = this.normalizeMessageKind(
      message.kind ?? message.Kind
    );
    let content = message.content ?? message.Content ?? null;

    if (
      normalizedKind === 1 &&
      normalizedImage &&
      typeof content === "string" &&
      (content === normalizedImage.key ||
        content === `${normalizedImage.bucket}/${normalizedImage.key}`)
    ) {
      content = null;
    }

    return {
      id: message.id ?? message.Id,
      conversationId: message.conversationId ?? message.ConversationId,
      content,
      sentAt,
      isFromSalon: Boolean(message.isFromSalon ?? message.IsFromSalon ?? false),
      readBySalon: Boolean(message.readBySalon ?? message.ReadBySalon ?? false),
      readByClient: Boolean(
        message.readByClient ?? message.ReadByClient ?? false
      ),
      kind: normalizedKind,
      image: normalizedImage,
      signedImageUrl:
        (message as any).signedImageUrl ??
        (message as any).SignedImageUrl ??
        null,
    };
  }

  private normalizeConversationNotification(
    notification: any
  ): ConversationNotificationPayload {
    const rawId =
      notification?.conversationId ??
      notification?.ConversationId ??
      notification?.id ??
      notification?.Id ??
      notification;

    if (!rawId) {
      throw new Error("Invalid conversation notification payload");
    }

    return {
      conversationId: String(rawId),
    };
  }

  private formatImageForHub(image: ChatImageDto) {
    return {
      bucket: image.bucket,
      Bucket: image.bucket,
      key: image.key,
      Key: image.key,
      width: image.width,
      Width: image.width,
      height: image.height,
      Height: image.height,
      sizeBytes: image.sizeBytes,
      SizeBytes: image.sizeBytes,
      mimeType: image.mimeType,
      MimeType: image.mimeType,
    };
  }

  private async attachSignedImageUrl(
    message: MessageResponse | NormalizedMessageResponse
  ): Promise<NormalizedMessageResponse> {
    const normalizedMessage = this.normalizeMessage(message);

    if (normalizedMessage.kind === 1) {
      if (!normalizedMessage.image?.bucket || !normalizedMessage.image?.key) {
        if (isDevelopment) {
          console.warn(
            "⚠️ Chat: Image message missing storage metadata",
            normalizedMessage
          );
        }
        return { ...normalizedMessage };
      }
    } else {
      // still return a shallow copy to avoid accidental mutations downstream
      return { ...normalizedMessage };
    }

    if (normalizedMessage.signedImageUrl) {
      return normalizedMessage;
    }

    const cacheKey = this.getImageCacheKey(
      normalizedMessage.image.bucket,
      normalizedMessage.image.key
    );
    const cachedUrl = this.imageUrlCache.get(cacheKey);
    if (cachedUrl) {
      return { ...normalizedMessage, signedImageUrl: cachedUrl };
    }

    try {
      const signedUrl = await getSignedDownloadUrl(
        normalizedMessage.image.bucket,
        normalizedMessage.image.key,
        SIGNED_URL_TTL_SECONDS
      );

      this.imageUrlCache.set(cacheKey, signedUrl);
      return { ...normalizedMessage, signedImageUrl: signedUrl };
    } catch (error) {
      if (isDevelopment) {
        console.error("❌ Chat: Failed to resolve signed image URL", error);
      }
      return { ...normalizedMessage, signedImageUrl: null };
    }
  }

  async connect(): Promise<void> {
    if (
      this.isConnecting ||
      this.hubConnection?.state === SignalR.HubConnectionState.Connected
    ) {
      if (isDevelopment) {
        console.log("🔌 Chat: Already connected or connecting");
      }
      return;
    }

    this.isConnecting = true;

    try {
      const hubUrl =
        isDevelopment &&
        (!RAW_CHAT_HUB_URL || RAW_CHAT_HUB_URL.startsWith("http"))
          ? "/chat-hub" // run through Vite proxy so auth cookies survive cross-origin
          : RAW_CHAT_HUB_URL || "/chat-hub";
      if (isDevelopment) {
        console.log(`🔌 Chat: Attempting to connect to: ${hubUrl}`);
      }

      const connectionOptions: SignalR.IHttpConnectionOptions = {
        withCredentials: true,
        transport: SignalR.HttpTransportType.WebSockets,
      };

      if (isDevelopment) {
        connectionOptions.skipNegotiation = true;
      }

      // Allow the negotiate endpoint in production so load balancers/proxies can hand back the right socket endpoint.
      this.hubConnection = new SignalR.HubConnectionBuilder()
        .withUrl(hubUrl, connectionOptions)
        .withHubProtocol(new MessagePackHubProtocol())
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext: any) => {
            this.reconnectAttempts = retryContext.previousRetryCount;
            if (this.reconnectAttempts > this.maxReconnectAttempts) {
              return null;
            }
            return Math.min(
              1000 * Math.pow(2, retryContext.previousRetryCount),
              30000
            );
          },
        })
        .configureLogging(
          isDevelopment
            ? SignalR.LogLevel.Information
            : SignalR.LogLevel.Warning
        )
        .build();

      this.hubConnection.onclose((error: any) => {
        if (isDevelopment) {
          console.warn(
            "🔌 Chat: Connection closed",
            error?.message || "No error"
          );
        }
        this.isConnecting = false;
      });

      this.hubConnection.onreconnecting((error: any) => {
        if (isDevelopment) {
          console.log("🔄 Chat: Reconnecting...", error?.message || "No error");
        }
      });

      this.hubConnection.onreconnected((connectionId: any) => {
        if (isDevelopment) {
          console.log("✅ Chat: Reconnected with ID:", connectionId);
        }
        this.reconnectAttempts = 0;

        if (this.currentConversationId) {
          this.hubConnection
            ?.invoke("JoinConversation", this.currentConversationId)
            .catch((err) => {
              if (isDevelopment) {
                console.warn(
                  "Chat: Failed to rejoin conversation after reconnect",
                  err
                );
              }
            });
        }
      });

      this.hubConnection.on("Error", (error: string) => {
        console.error("❌ Chat: Hub error", error);
      });

      this.hubConnection.on("error", (error: string) => {
        console.error("❌ Chat: Hub error", error);
      });

      if (this.conversationNotificationHandler) {
        this.hubConnection.on(
          "ConversationNotification",
          this.conversationNotificationHandler
        );
      }

      await this.hubConnection.start();
      this.reconnectAttempts = 0;

      if (isDevelopment) {
        console.log("🚀 Chat: SignalR connection established");
      }

      // after successful start, wire LastMessageRead handler so callers can subscribe
      this.hubConnection?.on(
        "LastMessageRead",
        (message: MessageResponse | NormalizedMessageResponse | boolean) => {
          try {
            // Server sends 'false' or boolean acknowledgment, not a message object
            if (typeof message === 'boolean') {
              return;
            }
            
            if (this.lastReadHandler && message) {
              const normalized = this.normalizeMessage(message);
              this.lastReadHandler(normalized);
            }
          } catch (error) {
            console.error("❌ Chat: LastMessageRead handler error", error, message);
          }
        }
      );
    } catch (error) {
      console.error("❌ Chat: Failed to establish SignalR connection", error);
      throw error;
    } finally {
      this.isConnecting = false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.hubConnection) {
      try {
        await this.hubConnection.stop();
        if (isDevelopment) {
          console.log("🔌 Chat: SignalR connection closed");
        }
      } catch (error) {
        console.error("❌ Chat: Error disconnecting from SignalR", error);
      } finally {
        this.hubConnection = null;
        this.isConnecting = false;
      }
    }
  }

  get connectionState(): SignalR.HubConnectionState {
    return this.hubConnection?.state || SignalR.HubConnectionState.Disconnected;
  }

  get isConnected(): boolean {
    return this.hubConnection?.state === SignalR.HubConnectionState.Connected;
  }

  onMessageReceived(
    handler: (message: NormalizedMessageResponse) => void
  ): void {
    if (!this.hubConnection) return;

    if (this.messageHandler) {
      this.hubConnection.off("MessageReceived", this.messageHandler);
    }

    this.messageHandler = (
      message: MessageResponse | NormalizedMessageResponse
    ) => {
      this.attachSignedImageUrl(message)
        .then((enrichedMessage) => {
          if (isDevelopment) {
            console.log("📥 Chat: Message received", enrichedMessage);
          }

          // call UI handler first
          handler(enrichedMessage);

          // if we're currently joined to this conversation notify server that we read the last message
          if (
            this.currentConversationId &&
            enrichedMessage.conversationId === this.currentConversationId
          ) {
            // best-effort, don't await here to avoid blocking UI
            this.markLastMessageRead(this.currentConversationId).catch(
              (err) => {
                if (isDevelopment)
                  console.warn("Chat: markLastMessageRead failed", err);
              }
            );
          }
        })
        .catch((err) => {
          console.error("❌ Chat: Error handling incoming message", err);
        });
    };

    this.hubConnection.on("MessageReceived", this.messageHandler);
  }

  onConversationNotification(
    handler: (notification: ConversationNotificationPayload) => void
  ): () => void {
    if (this.conversationNotificationHandler && this.hubConnection) {
      this.hubConnection.off(
        "ConversationNotification",
        this.conversationNotificationHandler
      );
    }

    const wrappedHandler = (notification: any) => {
      try {
        const normalized = this.normalizeConversationNotification(
          notification
        );
        handler(normalized);
      } catch (error) {
        if (isDevelopment) {
          console.error(
            "❌ Chat: Failed to handle conversation notification",
            error
          );
        }
      }
    };

    this.conversationNotificationHandler = wrappedHandler;

    if (this.hubConnection) {
      this.hubConnection.on("ConversationNotification", wrappedHandler);
    }

    return () => {
      if (
        this.hubConnection &&
        this.conversationNotificationHandler === wrappedHandler
      ) {
        this.hubConnection.off(
          "ConversationNotification",
          wrappedHandler
        );
      }

      if (this.conversationNotificationHandler === wrappedHandler) {
        this.conversationNotificationHandler = undefined;
      }
    };
  }

  // allow consumers to subscribe to LastMessageRead broadcasts
  onLastMessageRead(
    handler: (message: NormalizedMessageResponse) => void
  ): void {
    this.lastReadHandler = handler;
  }

  onError(handler: (error: string) => void): void {
    this.hubConnection?.on("Error", (error: string) => {
      console.error("❌ Chat: Hub error", error);
      handler(error);
    });
  }

  onTyping(
    handler: (conversationId: string, userId: string, isTyping: boolean) => void
  ): void {
    this.hubConnection?.on("UserTyping", handler);
  }

  async join(conversationId: string): Promise<void> {
    try {
      const connection = this.ensureConnection();
      await connection.invoke("JoinConversation", conversationId);
      this.currentConversationId = conversationId;
      if (isDevelopment) {
        console.log(`🏠 Chat: Joined conversation ${conversationId}`);
      }
      // after joining, tell server we read the last message (if any)
      try {
        await this.markLastMessageRead(conversationId);
      } catch (err) {
        if (isDevelopment)
          console.warn("Chat: markLastMessageRead after join failed", err);
      }
    } catch (error) {
      console.error("❌ Chat: Failed to join conversation", error);
      throw error;
    }
  }

  async leave(conversationId: string): Promise<void> {
    try {
      const connection = this.ensureConnection();
      await connection.invoke("LeaveConversation", conversationId);
      // clear currentConversationId if it's the one we left
      if (this.currentConversationId === conversationId)
        this.currentConversationId = null;
      if (isDevelopment) {
        console.log(`🚪 Chat: Left conversation ${conversationId}`);
      }
    } catch (error) {
      console.error("❌ Chat: Failed to leave conversation", error);
      throw error;
    }
  }

  // new: tell backend to mark the last message in a conversation as read
  async markLastMessageRead(conversationId: string): Promise<void> {
    try {
      const connection = this.ensureConnection();
      if (isDevelopment) {
        console.log("🔖 Chat: MarkLastMessageRead ->", conversationId);
      }
      await connection.invoke("MarkLastMessageRead", conversationId);
    } catch (err) {
      console.error("❌ Chat: MarkLastMessageRead failed", err);
      throw err;
    }
  }

  async sendMessage(conversationId: string, content: string): Promise<void> {
    try {
      const connection = this.ensureConnection();
      if (isDevelopment) {
        console.log("📤 Chat: Sending message", { conversationId, content });
      }
      await connection.invoke("SendMessage", conversationId, content);
    } catch (error) {
      console.error("❌ Chat: Failed to send message", error);
      throw error;
    }
  }

  async sendImageMessage(
    conversationId: string,
    image: ChatImageDto
  ): Promise<void> {
    try {
      const connection = this.ensureConnection();
      if (isDevelopment) {
        console.log("📤 Chat: Sending image message", {
          conversationId,
          image,
        });
      }

      const payload = this.formatImageForHub(image);

      await connection.invoke("SendImageMessage", conversationId, payload);
    } catch (error) {
      console.error("❌ Chat: Failed to send image message", error);
      throw error;
    }
  }

  async sendTyping(conversationId: string, isTyping: boolean): Promise<void> {
    try {
      const connection = this.ensureConnection();
      await connection.invoke("SendTyping", conversationId, isTyping);
    } catch (error) {
      console.error("❌ Chat: Failed to send typing indicator", error);
    }
  }

  async markAsRead(conversationId: string): Promise<void> {
    try {
      const connection = this.ensureConnection();
      await connection.invoke("MarkAsRead", conversationId);
    } catch (error) {
      console.error("❌ Chat: Failed to mark messages as read", error);
    }
  }

  async fetchConversations() {
    if (isDevelopment) {
      console.log("📋 Chat: Fetching conversations");
    }
    return await api.get<ConversationResponse[]>("/chats/user-conversations");
  }

  async fetchMessages(
    conversationId: string,
    page?: number,
    limit?: number
  ): Promise<ApiResponse<NormalizedMessageResponse[]>> {
    if (isDevelopment) {
      console.log(
        "📄 Chat: Fetching messages for conversation",
        conversationId
      );
    }

    const params: any = {};
    if (page !== undefined) params.page = page;
    if (limit !== undefined) params.limit = limit;

    const response = await api.get<MessageResponse[]>(
      `/chats/conversations/${conversationId}/messages`,
      params
    );

    if (response.success && Array.isArray(response.data)) {
      const enrichedMessages = await Promise.all(
        response.data.map((message) => this.attachSignedImageUrl(message))
      );

      return {
        ...response,
        data: enrichedMessages,
      } as ApiResponse<NormalizedMessageResponse[]>;
    }

    return response as ApiResponse<NormalizedMessageResponse[]>;
  }

  async createConversation(request: ConversationRequest) {
    try {
      if (isDevelopment) {
        console.log(
          "➕ Chat: Creating conversation for salon",
          request.salonId,
          "and client",
          request.clientId
        );
      }

      const response = await api.post<ConversationResponse>(
        "/chats/conversations",
        request
      );

      if (isDevelopment && response.success) {
        console.log("✅ Chat: Conversation created", response.data);
      }

      return response;
    } catch (error) {
      console.error("❌ Chat: Error creating conversation", error);
      throw error;
    }
  }

  async deleteConversation(conversationId: string) {
    if (isDevelopment) {
      console.log("🗑️ Chat: Deleting conversation", conversationId);
    }
    return await api.delete(`/chats/conversations/${conversationId}`);
  }

  async getConversation(conversationId: string) {
    return await api.get<ConversationResponse>(
      `/chats/conversations/${conversationId}`
    );
  }

  async searchConversations(query: string) {
    return await api.get<ConversationResponse[]>("/chats/search", {
      query,
    });
  }
}

export const chatService = new ChatService();
