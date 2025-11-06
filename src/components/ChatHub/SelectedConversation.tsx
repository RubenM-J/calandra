import React from "react";
import {
  ConversationResponse,
  NormalizedMessageResponse,
} from "../../types/conversation";
import ConversationHeader from "./ConversationHeader";
import ConversationMessages from "./ConversationMessages";
import ConversationInput from "./ConversationInput";

interface SelectedConversationProps {
  conversation: ConversationResponse;
  onClose: () => void;
  messages: NormalizedMessageResponse[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onImageSelected: (file: File) => void;
  isUploadingImage: boolean;
  onImageClick: (imageUrl: string) => void;
  onShowClientDetails: () => void;
}

const SelectedConversation: React.FC<SelectedConversationProps> = ({
  conversation,
  onClose,
  messages,
  input,
  onInputChange,
  onSend,
  onImageSelected,
  isUploadingImage,
  onImageClick,
  onShowClientDetails,
}) => {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <ConversationHeader 
        clientName={conversation.client.fullName} 
        clientId={conversation.client.id}
        onClose={onClose}
        onShowClientDetails={onShowClientDetails}
      />
      <div className="flex-1 overflow-hidden">
        <ConversationMessages messages={messages} onImageClick={onImageClick}/>
      </div>
      <div className="flex-shrink-0">
        <ConversationInput 
          value={input} 
          onChange={onInputChange} 
          onSend={onSend}
          onImageSelected={onImageSelected}
          isUploadingImage={isUploadingImage}
        />
      </div>
    </div>
  );
};

export default SelectedConversation;
