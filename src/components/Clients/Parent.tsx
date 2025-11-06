import React, { useState } from "react";
import { ProductsMenu } from "../Products/ProductsMenu";
import AllClientsTab from "./Tabs/AllClientsTab";
import TopClientsTab from "./Tabs/TopClientsTab";
import InactiveClientsTab from "./Tabs/InactiveClientsTab";
import ClientDetailsModal from "./ClientDetailsModal";
import AttentionItemCreateModal from "./AttentionItemCreateModal";
import AttentionItemDetailsModal from "./AttentionItemDetailsModal";
import {
  useBanClientMutation,
  useUnbanClientMutation,
  useAttentionItemsQuery,
  useCreateAttentionItemMutation,
  useDeleteAttentionItemMutation,
  useUpdateAttentionItemMutation,
} from "../../hooks/queries/useClientQuery";
import { UsersIcon, TrophyIcon, ClockIcon } from "@heroicons/react/24/outline";
import {
  UsersIcon as UsersIconSolid,
  TrophyIcon as TrophyIconSolid,
  ClockIcon as ClockIconSolid,
} from "@heroicons/react/24/solid";
import { useLanguage } from "../../hooks/useTranslation";
import { useQueryClient } from "@tanstack/react-query";
import { Client, AttentionItem } from "../../types/client";

export type ClientTab = "all" | "top" | "inactive";

interface ClientsParentProps {
  salonId: string;
  showToast: (message: string) => void;
}

const ClientsParent: React.FC<ClientsParentProps> = ({ salonId, showToast }) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedAttentionItems, setSelectedAttentionItems] = useState<string[]>([]);
  const [showAddAttentionItemModal, setShowAddAttentionItemModal] = useState(false);
  const [selectedAttentionItem, setSelectedAttentionItem] = useState<AttentionItem | null>(null);
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const banClientMutation = useBanClientMutation();
  const unbanClientMutation = useUnbanClientMutation();
  const createAttentionItemMutation = useCreateAttentionItemMutation();
  const deleteAttentionItemMutation = useDeleteAttentionItemMutation();
  const updateAttentionItemMutation = useUpdateAttentionItemMutation();
  const attentionItemsQuery = useAttentionItemsQuery(selectedClient?.id || "");
  const attentionItems = attentionItemsQuery.data || [];
  const attentionItemsLoading = attentionItemsQuery.isLoading;

  const menuItems = [
    {
      label: t("all_clients"),
      outlineIcon: (cls: string) => <UsersIcon className={cls} />,
      solidIcon: (cls: string) => <UsersIconSolid className={cls} />,
    },
    {
      label: t("top_clients"),
      outlineIcon: (cls: string) => <TrophyIcon className={cls} />,
      solidIcon: (cls: string) => <TrophyIconSolid className={cls} />,
    },
    {
      label: t("inactive_clients"),
      outlineIcon: (cls: string) => <ClockIcon className={cls} />,
      solidIcon: (cls: string) => <ClockIconSolid className={cls} />,
    },
  ];

  const onSelect = (c: Client) => {
    if (!c) return;
    setSelectedClient(c);
  };

  const handleCloseDetails = () => {
    setSelectedClient(null);
    setSelectedAttentionItems([]);
  };

  const handleAddAttentionItem = () => {
    setShowAddAttentionItemModal(true);
  };

  const handleCloseAddAttentionItemModal = () => {
    setShowAddAttentionItemModal(false);
  };

  const handleCreateAttentionItem = (description: string, priority: "Low" | "Medium" | "High") => {
    if (!selectedClient) return;

    createAttentionItemMutation.mutate(
      {
        salonClientId: selectedClient.id,
        data: {
          description,
          priority,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedClient.id] });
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
    if (!selectedClient || selectedAttentionItems.length === 0) return;

    try {
      // Delete all selected items
      await Promise.all(
        selectedAttentionItems.map((itemId) =>
          deleteAttentionItemMutation.mutateAsync({ attentionItemId: itemId })
        )
      );

      // Invalidate queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedClient.id] });
      
      // Clear selection after successful deletion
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

      // Invalidate queries to refresh the list
      if (selectedClient) {
        queryClient.invalidateQueries({ queryKey: ["attentionItems", selectedClient.id] });
      }
      
      setSelectedAttentionItem(null);
      showToast(t("attention_item_updated"));
    } catch (error) {
      console.error("Failed to update attention item:", error);
      showToast(t("attention_item_update_error"));
    }
  };

  const handleBanClient = async (client: Client, reason: string) => {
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
        salonId,
        clientId: client.clientId,
        data: requestData,
      });

      queryClient.invalidateQueries({ queryKey: ["clients", salonId] });      
      handleCloseDetails();
    } catch (error) {
      console.error("Failed to ban client:", error);
    }
  };

  const handleUnbanClient = async (client: Client) => {
    try {
      await unbanClientMutation.mutateAsync({
        salonId,
        clientId: client.clientId,
      });

      queryClient.invalidateQueries({ queryKey: ["clients", salonId] });      
      handleCloseDetails();
    } catch (error) {
      console.error("Failed to unban client:", error);
    }
  };

  return (
    <div className="bg-white rounded-[28px] h-full flex flex-col p-0">
      <div className="flex justify-between border-b border-gray-100 pb-4 px-4 pt-4">
        <h2 className="text-xl font-semibold m-0">{t("client")}</h2>
      </div>
      <div className="flex flex-col sm:flex-row flex-1 min-h-0">
        <ProductsMenu
          menuItems={menuItems}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
          loadingProducts={false}
        />

        <div className="flex-1 p-4 bg-cal-pagebg min-h-0">
          {selectedIndex === 0 && (
            <AllClientsTab salonId={salonId} onSelect={onSelect} />
          )}
          {selectedIndex === 1 && (
            <TopClientsTab salonId={salonId} onSelect={onSelect} />
          )}
          {selectedIndex === 2 && (
            <InactiveClientsTab salonId={salonId} onSelect={onSelect} />
          )}
        </div>
      </div>
      {selectedClient && (
        <ClientDetailsModal 
          client={selectedClient}
          onClose={handleCloseDetails}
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
      {selectedClient && (
        <AttentionItemCreateModal
          open={showAddAttentionItemModal}
          onClose={handleCloseAddAttentionItemModal}
          onSubmit={handleCreateAttentionItem}
          isPending={createAttentionItemMutation.isPending}
        />
      )}
      {selectedAttentionItem && (
        <AttentionItemDetailsModal
          item={selectedAttentionItem}
          onClose={() => setSelectedAttentionItem(null)}
          onUpdate={handleUpdateAttentionItem}
          isPending={updateAttentionItemMutation.isPending}
        />
      )}
    </div>
  );
};

export default ClientsParent;
