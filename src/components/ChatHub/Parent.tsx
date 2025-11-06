import ConversationList from "./ConversationList";
import { chatService } from "../../api/chathub/messages";
import { useState, useEffect, useCallback } from "react";
import SelectedConversation from "./SelectedConversation";
import { useConversationsQuery } from "../../hooks/queries/useConversationQuery";
import { useQueryClient } from "@tanstack/react-query";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import {
  ConversationResponse,
  NormalizedMessageResponse,
} from "../../types/conversation";
import Info from "../ui/elements/Info";
import AddButton from "../ui/buttons/AddButton";
import BackButton from "../ui/buttons/BackButton";
import NewMessageModal from "./NewMessageModal";
import ImagePreviewModal from "../ui/prompt/ImagePreviewModal";
import ClientDetailsModal from "../Clients/ClientDetailsModal";
import { useLanguage } from "../../hooks/useTranslation";
import { useUIStore } from "../../store/useUIStore";
import { useToast } from "../../contexts/ToastContext";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/solid";
import { getSignedUploadUrl } from "../../api/supabase/supabase";
import { uploadFileWithSignedUrl } from "../../api/supabase/upload";
import { 
  useAttentionItemsQuery,
  useCreateAttentionItemMutation,
  useDeleteAttentionItemMutation,
  useUpdateAttentionItemMutation,
  useBanClientMutation,
  useUnbanClientMutation,
} from "../../hooks/queries/useClientQuery";
import AttentionItemCreateModal from "../Clients/AttentionItemCreateModal";
import AttentionItemDetailsModal from "../Clients/AttentionItemDetailsModal";
import { AttentionItem } from "../../types/client";

const isDevelopment = import.meta.env.MODE === "development";

const readImageDimensions = (file: File): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      const dimensions = {
        width: image.naturalWidth,
        height: image.naturalHeight,
      };
      URL.revokeObjectURL(objectUrl);
      resolve(dimensions);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read image dimensions"));
    };

    image.decoding = "async";
    image.src = objectUrl;
  });

interface ParentProps {
  isFullscreen?: boolean;
}

const Parent = ({ isFullscreen = false }: ParentProps) => {
  const [selectedConversation, setSelectedConversation] = useState<ConversationResponse | null>(null);
  const [showConversation, setShowConversation] = useState(false);
  const [isNewMessageFormOpen, setIsNewMessageFormOpen] = useState(false);
  const [isSubmittingNewMessage, setIsSubmittingNewMessage] = useState(false);
  const [messages, setMessages] = useState<NormalizedMessageResponse[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [showClientDetails, setShowClientDetails] = useState(false);
  const [selectedAttentionItems, setSelectedAttentionItems] = useState<string[]>([]);
  const [showAddAttentionItemModal, setShowAddAttentionItemModal] = useState(false);
  const [selectedAttentionItem, setSelectedAttentionItem] = useState<AttentionItem | null>(null);
  const { t } = useLanguage();
  const { setFullscreenChat } = useUIStore();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const { data: conversations = [], isLoading: loading, error } = useConversationsQuery();

  // Fetch attention items for selected client
  const attentionItemsQuery = useAttentionItemsQuery(selectedConversation?.client.id || "");
  const attentionItems = attentionItemsQuery.data || [];
  const attentionItemsLoading = attentionItemsQuery.isLoading;

  // Mutations
  const createAttentionItemMutation = useCreateAttentionItemMutation();
  const deleteAttentionItemMutation = useDeleteAttentionItemMutation();
  const updateAttentionItemMutation = useUpdateAttentionItemMutation();
  const banClientMutation = useBanClientMutation();
  const unbanClientMutation = useUnbanClientMutation();

  const handleShowClientDetails = () => {
    setShowClientDetails(true);
  };

  const handleCloseClientDetails = () => {
    setShowClientDetails(false);
    setSelectedAttentionItems([]);
  };

  const handleAddAttentionItem = () => {
    setShowAddAttentionItemModal(true);
  };

  const handleCloseAddAttentionItemModal = () => {
    setShowAddAttentionItemModal(false);
  };

  const handleCreateAttentionItem = (description: string, priority: "Low" | "Medium" | "High") => {
    if (!selectedConversation) return;

    createAttentionItemMutation.mutate(
      {
        salonClientId: selectedConversation.client.id,
        data: {
          description,
          priority,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedConversation.client.id] });
          setShowAddAttentionItemModal(false);
          showToast(t("attention_item_created"));
        },
        onError: (error) => {
          console.error("Failed to create attention item:", error);
          showToast(t("attention_item_create_error"));
        },
      }
    );
  };

  const handleDeleteSelectedAttentionItems = async () => {
    if (!selectedConversation || selectedAttentionItems.length === 0) return;

    try {
      await Promise.all(
        selectedAttentionItems.map((itemId) =>
          deleteAttentionItemMutation.mutateAsync({ attentionItemId: itemId })
        )
      );

      queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedConversation.client.id] });
      setSelectedAttentionItems([]);
      showToast(t("attention_items_deleted"));
    } catch (error) {
      console.error("Failed to delete attention items:", error);
      showToast(t("attention_items_delete_error"));
    }
  };

  const handleUpdateAttentionItem = async (
    description: string, 
    priority: "Low" | "Medium" | "High", 
    done: boolean, 
    deadlineUtc?: string
  ) => {
    if (!selectedAttentionItem) return;

    try {
      await updateAttentionItemMutation.mutateAsync({
        attentionItemId: selectedAttentionItem.id,
        data: {
          description,
          priority,
          done,
          deadlineUtc: deadlineUtc ? new Date(deadlineUtc).toISOString() : undefined,
        },
      });

      if (selectedConversation) {
        queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedConversation.client.id] });
      }
      
      setSelectedAttentionItem(null);
      showToast(t("attention_item_updated"));
    } catch (error) {
      console.error("Failed to update attention item:", error);
      showToast(t("attention_item_update_error"));
    }
  };

  const handleBanClient = async (client: any, reason: string) => {
    if (!profile?.ownedSalon?.id) return;

    try {
      const now = new Date();
      const banDate = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 30,
        now.getUTCHours(),
        now.getUTCMinutes(),
        now.getUTCSeconds(),
        now.getUTCMilliseconds()
      ));
      
      const formattedDate = banDate.toISOString();
      const requestData = {
        reason: reason || "Banned from salon",
        bannedUntilOffset: formattedDate,
      };

      await banClientMutation.mutateAsync({
        salonId: profile.ownedSalon.id,
        clientId: client.id,
        data: requestData,
      });

      queryClient.invalidateQueries({ queryKey: ["conversations"] });      
      handleCloseClientDetails();
      showToast("Client banned successfully");
    } catch (error) {
      console.error("Failed to ban client:", error);
      showToast("Failed to ban client");
    }
  };

  const handleUnbanClient = async (client: any) => {
    if (!profile?.ownedSalon?.id) return;

    try {
      await unbanClientMutation.mutateAsync({
        salonId: profile.ownedSalon.id,
        clientId: client.id,
      });

      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      handleCloseClientDetails();
      showToast("Client unbanned successfully");
    } catch (error) {
      console.error("Failed to unban client:", error);
      showToast("Failed to unban client");
    }
  };

  useEffect(() => {
    const initConnection = async () => {
      try {
        await chatService.connect();
      } catch (error) {
        console.error("Failed to initialize SignalR connection:", error);
      }
    };
    initConnection();
  }, []);

  const handleSelectConversation = (conversation: ConversationResponse) => {
    setSelectedConversation(conversation);
    setShowConversation(true);
    setIsUploadingImage(false);
  };

  const handleBackToList = () => {
    setShowConversation(false);
    setSelectedConversation(null);
    setMessages([]);
    setCurrentInput("");
    setIsUploadingImage(false);
  };

  useEffect(() => {
    if (!selectedConversation) return;

    const loadMessages = async () => {
      try {
        const messagesResponse = await chatService.fetchMessages(selectedConversation.id, 1, 100);
        if (messagesResponse.success && Array.isArray(messagesResponse.data)) {
          setMessages(messagesResponse.data);
        } else {
          throw new Error(messagesResponse.error || "Failed to load messages");
        }
      } catch (error) {
        console.error("Error retrieving messages", error);
        showToast("Error loading messages");
      }
    };

    const setupSignalR = async () => {
      try {
        // Ensure connection is established before joining
        if (!chatService.isConnected) {
          await chatService.connect();
        }

        await chatService.join(selectedConversation.id);

        chatService.onMessageReceived((message: NormalizedMessageResponse) => {
          if (message.conversationId === selectedConversation.id) {
            setMessages((prev) => [...prev, message]);
          } else if (isDevelopment) {
            console.debug("Ignoring message for non-active conversation", message.conversationId);
          }
        });
      } catch (error) {
        console.error("SignalR error:", error);
        showToast("Error connecting to chat");
      }
    };

    loadMessages();
    setupSignalR();

    return () => {
      if (selectedConversation) {
        chatService.leave(selectedConversation.id);
      }
    };
  }, [selectedConversation, t]);

  const handleSendMessage = async () => {
    if (!currentInput.trim() || !selectedConversation) return;

    try {
      await chatService.sendMessage(selectedConversation.id, currentInput);
      const messagesResponse = await chatService.fetchMessages(selectedConversation.id);
      if (messagesResponse.success && Array.isArray(messagesResponse.data)) {
        setMessages(messagesResponse.data);
      }
      setCurrentInput("");
    } catch (error) {
      console.error(t("send_failed"), error);
      showToast("Error sending message");
    }
  };

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (!selectedConversation) return;

      if (!file.type?.startsWith("image/")) {
        showToast("Only image files are supported");
        return;
      }

      const salonId =
        selectedConversation.salonId || profile?.ownedSalon?.id || null;
      if (!salonId) {
        showToast("Missing salon information for upload");
        return;
      }

      setIsUploadingImage(true);

      try {
        let dimensions = { width: 0, height: 0 };
        try {
          dimensions = await readImageDimensions(file);
        } catch (error) {
          if (isDevelopment) {
            console.warn("Failed to determine image dimensions", error);
          }
        }

        const uploadInfo = await getSignedUploadUrl(
          salonId,
          selectedConversation.id,
          file.name
        );

        await uploadFileWithSignedUrl(uploadInfo, file);

        await chatService.sendImageMessage(selectedConversation.id, {
          bucket: uploadInfo.bucket,
          key: uploadInfo.key,
          width: dimensions.width,
          height: dimensions.height,
          sizeBytes: file.size,
          mimeType: file.type || "image/jpeg",
        });
      } catch (error) {
        console.error("Error uploading image", error);
        showToast("Error uploading image");
      } finally {
        setIsUploadingImage(false);
      }
    },
    [selectedConversation, profile, showToast]
  );

  const handleNewConversation = () => {
    setIsNewMessageFormOpen(true);
  };

  const handleCloseNewMessageForm = () => {
    setIsNewMessageFormOpen(false);
  };

  const handleNewMessageSubmit = async (clientId: string, message: string) => {
    setIsSubmittingNewMessage(true);
    try {
      const salonId = profile?.ownedSalon?.id;
      if (!salonId) {
        throw new Error("No salon ID found");
      }

      const conversationRequest = {
        salonId: salonId,
        clientId: clientId,
      };
      
      const conversationResponse = await chatService.createConversation(conversationRequest);
      const newConversation = conversationResponse.data;
      
      await chatService.sendMessage(newConversation.id, message);
      await queryClient.invalidateQueries({ queryKey: ['conversations'] });
      
      setSelectedConversation(newConversation);
      setShowConversation(true);
      setIsNewMessageFormOpen(false);
    } catch (error) {
      console.error("Error creating conversation and sending message:", error);
      showToast("Error sending message");
    } finally {
      setIsSubmittingNewMessage(false);
    }
  };

  const containerClasses = isFullscreen
    ? "fixed inset-0 z-50 bg-white flex flex-col"
    : "flex bg-white rounded-[24px] border border-gray-300 shadow-md relative";
  
  const containerStyles = isFullscreen
    ? {}
    : { width: '33vw', height: '45vh', minHeight: 350, maxHeight: '45vh' };

  return (
    <div className={containerClasses} style={containerStyles}>
      {isFullscreen && (
        <div className="flex items-center justify-between p-2 border-b border-gray-200">
          <div className="flex items-center">
            <BackButton 
              onClick={() => setFullscreenChat(false)} 
              text={t("chat")} 
            />
          </div>
          <AddButton onClick={handleNewConversation} text={t("new_chat")} />
        </div>
      )}
      <div className={isFullscreen ? "flex-1 overflow-hidden" : "w-full h-full"}>
        <div className="md:hidden w-full h-full">
          {!showConversation ? (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 overflow-hidden">
                <ConversationList
                  conversations={conversations}
                  loading={loading}
                  error={error?.message || null}
                  onSelect={handleSelectConversation}
                  selectedConversationId={selectedConversation?.id ?? null}
                  isHorizontal={false}
                />
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 overflow-hidden">
                {selectedConversation && (
                  <SelectedConversation
                    conversation={selectedConversation}
                    onClose={handleBackToList}
                    messages={messages}
                    input={currentInput}
                    onInputChange={setCurrentInput}
                    onSend={handleSendMessage}
                    onImageSelected={handleImageUpload}
                    isUploadingImage={isUploadingImage}
                    onImageClick={setPreviewImageUrl}
                    onShowClientDetails={handleShowClientDetails}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:flex w-full h-full">
          <div className="flex flex-col">
            
            <div className="flex-1 overflow-hidden">
              <ConversationList
                conversations={conversations}
                loading={loading}
                error={error?.message || null}
                onSelect={handleSelectConversation}
                selectedConversationId={selectedConversation?.id ?? null}
                isHorizontal={false}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {selectedConversation ? (
              <SelectedConversation
                conversation={selectedConversation}
                onClose={handleBackToList}
                messages={messages}
                input={currentInput}
                onInputChange={setCurrentInput}
                onSend={handleSendMessage}
                onImageSelected={handleImageUpload}
                isUploadingImage={isUploadingImage}
                onImageClick={setPreviewImageUrl}
                onShowClientDetails={handleShowClientDetails}
              />
            ) : (
              <Info message={t("select_a_conversation")} icon={
                <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              } />
            )}
          </div>
        </div>
      </div>
      <NewMessageModal 
        open={isNewMessageFormOpen} 
        onClose={handleCloseNewMessageForm}
        onSubmit={handleNewMessageSubmit}
        isSubmitting={isSubmittingNewMessage}
      />
      {previewImageUrl && (
        <ImagePreviewModal
          imageUrl={previewImageUrl}
          onClose={() => setPreviewImageUrl(null)}
        />
      )}
      {showClientDetails && selectedConversation && (
        <ClientDetailsModal
          client={selectedConversation.client as any}
          onClose={handleCloseClientDetails}
          onBanClient={handleBanClient}
          onUnbanClient={handleUnbanClient}
          attentionItems={attentionItems}
          attentionItemsLoading={attentionItemsLoading}
          selectedItems={selectedAttentionItems}
          onSelectionChange={setSelectedAttentionItems}
          onAddAttentionItem={handleAddAttentionItem}
          onDeleteSelected={handleDeleteSelectedAttentionItems}
          onSelectAttentionItem={setSelectedAttentionItem}
        />
      )}
      {selectedConversation && (
        <AttentionItemCreateModal
          open={showAddAttentionItemModal}
          onClose={handleCloseAddAttentionItemModal}
          onSubmit={handleCreateAttentionItem}
          isPending={createAttentionItemMutation.isPending}
        />
      )}
      {selectedConversation && selectedAttentionItem && (
        <AttentionItemDetailsModal
          onClose={() => setSelectedAttentionItem(null)}
          item={selectedAttentionItem}
          onUpdate={handleUpdateAttentionItem}
          isPending={updateAttentionItemMutation.isPending}
        />
      )}
    </div>
  );
};

export default Parent;
