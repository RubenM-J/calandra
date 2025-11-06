import React from "react";
import BackButton from "../ui/buttons/BackButton";
import InfoButton from "../ui/buttons/InfoButton";

type ConversationHeaderProps = {
  clientName: string;
  clientId: string;
  onClose: () => void;
  onShowClientDetails: () => void;
};

const ConversationHeader: React.FC<ConversationHeaderProps> = ({
  clientName,
  clientId,
  onClose,
  onShowClientDetails,
}) => {
  return (
    <div
      className="p-2 flex items-center gap-2 w-full justify-between"
      style={{
        background: "#FFFFFF",
        borderBottom: "1px solid #D6D6D6",
      }}
    >
      <BackButton onClick={onClose} text={clientName} />
      <InfoButton onClick={onShowClientDetails} title="View client details" />
    </div>
  );
};

export default ConversationHeader;