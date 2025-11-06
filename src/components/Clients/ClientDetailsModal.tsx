import React from "react";
import { useLanguage } from "../../hooks/useTranslation";
import CreateForm from "../ui/forms/CreateForm";
import GenericItemList, { ColumnConfig } from "../ui/lists/GenericItemList";
import InfoLabel from "../ui/labels/InfoLabel";
import { 
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/solid";
import BanButton from "../ui/buttons/BanButton";
import { Client, AttentionItem } from "../../types/client";

interface ClientDetailsModalProps {
  client: Client;
  onClose: () => void;
  onBanClient?: (client: Client, reason: string) => void;
  onUnbanClient?: (client: Client) => void;
  attentionItems: AttentionItem[];
  attentionItemsLoading: boolean;
  selectedItems: string[];
  onSelectionChange: (items: string[]) => void;
  onAddAttentionItem: () => void;
  onDeleteSelected: () => void;
  onSelectAttentionItem: (item: AttentionItem | null) => void;
}

const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  client,
  onClose,
  onBanClient,
  onUnbanClient,
  attentionItems,
  attentionItemsLoading,
  selectedItems,
  onSelectionChange,
  onAddAttentionItem,
  onDeleteSelected,
  onSelectAttentionItem,
}) => {
  const { t } = useLanguage();

  const attentionItemColumns: ColumnConfig<AttentionItem>[] = [
    {
      key: 'description',
      label: t('description'),
      width: '50%',
    },
    {
      key: 'priority',
      label: t('priority'),
      width: '20%',
    },
    {
      key: 'done',
      label: t('status'),
      width: '30%',
      render: (value: boolean) => (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          value ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {value ? (
            <>
              <CheckCircleIcon className="h-3 w-3 mr-1" />
              Done
            </>
          ) : (
            <>
              <XCircleIcon className="h-3 w-3 mr-1" />
              {t('pending')}
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <CreateForm
      onClose={onClose}
      open={true}
      title={client?.firstName + " " + client?.lastName}
      subtitle={t("client_information")}
      icon={<UserIcon />}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="space-y-3">
          <InfoLabel 
            icon={<PhoneIcon />}
            text={client?.phoneNumber || t("no_phone_number")}
          />
          {client?.email && (
            <InfoLabel 
              icon={<EnvelopeIcon />}
              text={client?.email}
            />
          )}
          {('firstVisit' in client && client?.firstVisit) && (
            <InfoLabel 
              icon={<CalendarIcon />}
              text={`${t("first_visit")}: ${new Date(client.firstVisit).toLocaleDateString()}`}
            />
          )}
          {client?.lastVisit && (
            <InfoLabel 
              icon={<CalendarIcon />}
              text={`${t("last_visit")}: ${new Date(client.lastVisit).toLocaleDateString()}`}
            />
          )}
          {('daysSinceLastVisit' in client && client.daysSinceLastVisit != null) && (
            <InfoLabel 
              icon={<CalendarIcon />}
              text={`${client.daysSinceLastVisit} ${t("days_ago")}`}
            />
          )}
        </div>
        <GenericItemList
          items={attentionItems}
          columns={attentionItemColumns}
          loading={attentionItemsLoading}
          loadingMessage={t("loading")}
          noItemsMessage="No attention items"
          isEditing={true}
          selectedItems={selectedItems}
          onSelectionChange={onSelectionChange}
          onAddItem={onAddAttentionItem}
          onDeleteSelected={selectedItems.length > 0 ? onDeleteSelected : undefined}
          onItemClick={onSelectAttentionItem}
          addButtonText={t("Add")}
          getItemId={(item) => item.id}
          title={t("attention_items")}
        />
        <BanButton client={client} onBanClient={onBanClient} onUnbanClient={onUnbanClient} />
      </div>
    </CreateForm>
  );
};

export default ClientDetailsModal;