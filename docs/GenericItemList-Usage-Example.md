// Example of how to replace the table in ProductDetailModal.tsx

// Replace the existing variants section (around line 155-221) with:

import GenericItemList, { ColumnConfig } from "../../ui/lists/GenericItemList";

// Inside your ProductDetailModal component, define the columns:
const variantColumns: ColumnConfig<any>[] = [
  {
    key: 'id',
    label: 'ID',
    width: 'w-[120px]',
    maxWidth: 'max-w-[120px]',
    truncate: true,
  },
  {
    key: 'displayName',
    label: t("name"),
    width: 'w-[180px]',
    maxWidth: 'max-w-[180px]',
    truncate: true,
  },
  {
    key: 'attributes',
    label: t("attributes"),
    width: 'w-[240px]',
    maxWidth: 'max-w-[240px]',
    truncate: true,
    render: (attributes: any) => JSON.stringify(attributes),
  },
  {
    key: 'price',
    label: t("price"),
  },
  {
    key: 'stock',
    label: t("stock"),
  },
];

// Then replace the entire variants section with:
<GenericItemList
  items={variants}
  columns={variantColumns}
  loading={loading}
  loadingMessage={t("loading_variants")}
  noItemsMessage="No variants found"
  isEditing={isEditing}
  selectedItems={selectedVariants}
  onSelectionChange={setSelectedVariants}
  onAddItem={handleAddVariant}
  onDeleteSelected={handleDeleteSelectedVariants}
  addButtonText={t("add_variant")}
  deleteButtonText={t("delete")}
  getItemId={(variant) => variant.id}
  title={t("variants")}
  itemCount={variants.length}
/>

// This replaces all the code from line 155 to 221 in your original file!
