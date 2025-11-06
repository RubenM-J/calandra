export interface ConversationRequest {
  salonId: string;
  clientId: string;
}

export interface Salon {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  fullName: string;
}

export type MessageKind = 0 | 1 | "Text" | "Image";

export type ChatImageDto = {
  bucket: string;
  key: string;
  width: number;
  height: number;
  sizeBytes: number;
  mimeType: string;
};

export type MessageResponse = {
  id: string;
  conversationId: string;
  content?: string | null;
  sentAt: string;
  isFromSalon: boolean;
  readBySalon: boolean;
  readByClient: boolean;
  kind: MessageKind;
  image?: ChatImageDto | null;
};

export type NormalizedMessageResponse = Omit<MessageResponse, "kind"> & {
  kind: 0 | 1;
  signedImageUrl?: string | null;
};

export interface ConversationResponse {
  id: string;
  salonId: string;
  clientId: string;
  createdAt: string;
  lastMessageAt: string;
  salon: Salon;
  client: Client;
  lastMessage: MessageResponse;
}

export interface SupabaseSignedUploadInfo {
  bucket: string;
  key: string;
  token: string;
  SignedUrl?: string;
  signedUrl?: string;
}

export interface MessageRequest {
  conversationId: string;
  content: string;
}

export interface ChatState {
  conversations: ConversationResponse[];
  currentConversation: ConversationResponse | null;
  messages: Record<string, NormalizedMessageResponse[]>;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}
