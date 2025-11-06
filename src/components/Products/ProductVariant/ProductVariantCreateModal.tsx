import React, { useState } from "react";
import { Product } from "../../../types/product";
import CreateForm from "../../ui/forms/CreateForm";
import FormTextarea from "../../ui/elements/FormTextarea";
import CancelButton from "../../ui/buttons/CancelButton";
import SubmitButton from "../../ui/buttons/SubmitButton";
import InputDropdown from "../../ui/forms/inputs/InputDropdown";
import InputText from "../../ui/forms/inputs/InputText";
import InputCheckbox from "../../ui/forms/inputs/InputCheckbox";
import FormWrapper from "../../ui/wrappers/FormWrapper";
import ButtonWrapper from "../../ui/wrappers/ButtonWrapper";
import { Squares2X2Icon, CurrencyDollarIcon, ArchiveBoxIcon } from "@heroicons/react/24/outline";

interface ProductVariantCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    productId: string;
    attributes: any | null;
    price: number;
    stock: number;
    lowStockThreshold: number;
    purchasableByClients: boolean;
  }) => void;
  products: Product[];
}

const ProductVariantCreateModal: React.FC<ProductVariantCreateModalProps> = ({ 
  open, 
  onClose, 
  onSubmit, 
  products 
}) => {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [attributes, setAttributes] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState("");
  const [purchasableByClients, setPurchasableByClients] = useState(true);

  const resetForm = () => {
    setSelectedProductId("");
    setAttributes("");
    setPrice("");
    setStock("");
    setLowStockThreshold("");
    setPurchasableByClients(true);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    let parsedAttributes = null;
    if (attributes.trim()) {
      try {
        parsedAttributes = JSON.parse(attributes);
      } catch {
        parsedAttributes = { description: attributes };
      }
    }

    onSubmit({
      productId: selectedProductId,
      attributes: parsedAttributes,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      lowStockThreshold: parseInt(lowStockThreshold, 10),
      purchasableByClients,
    });

    resetForm();
  }

  return (
    <CreateForm
      open={open}
      onClose={handleClose}
      title="Create New Product Variant"
      subtitle="Add a new variant to your product catalog"
      icon={<Squares2X2Icon />}
    >
      <FormWrapper onSubmit={handleSubmit}>
        <InputDropdown
          label="Product"
          icon={<Squares2X2Icon />}
          value={selectedProductId}
          onChange={setSelectedProductId}
          required
        >
          <option value="">Select a product...</option>
          {products.map(product => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </InputDropdown>
        <FormTextarea
          label="Attributes"
          icon={<ArchiveBoxIcon />}
          value={attributes}
          onChange={(value) => setAttributes(value)}
          rows={3}
          placeholder='{"size": "Large", "color": "Blue"} or simple description'
        />
        <p className="text-xs text-gray-500 -mt-4">
          Enter JSON object for structured attributes or simple text description
        </p>
        <div className="grid grid-cols-2 gap-4">
          <InputText
            label="Price ($)"
            icon={<CurrencyDollarIcon />}
            type="number"
            value={price}
            onChange={setPrice}
            placeholder="0.00"
            required
          />
          <InputText
            label="Stock"
            icon={<ArchiveBoxIcon />}
            type="number"
            value={stock}
            onChange={setStock}
            placeholder="0"
            required
          />
        </div>
        <InputText
          label="Low Stock Threshold"
          icon={<ArchiveBoxIcon />}
          type="number"
          value={lowStockThreshold}
          onChange={setLowStockThreshold}
          placeholder="0"
          required
        />
        <InputCheckbox
          label="Purchasable by clients"
          icon={<Squares2X2Icon />}
          checked={purchasableByClients}
          onChange={setPurchasableByClients}
          checkedText="Available for purchase"
          uncheckedText="Not available for purchase"
        />
        <ButtonWrapper>
          <CancelButton onClick={handleClose} />
          <SubmitButton
            disabled={!selectedProductId || !price || !stock || !lowStockThreshold}
            text="Create Variant"
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default ProductVariantCreateModal;