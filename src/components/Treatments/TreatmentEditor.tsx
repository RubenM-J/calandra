import React, { useEffect, useState } from "react";
import { TreatmentData } from "../../types/treatment";
import { CreateTreatmentRequest } from "../../hooks/queries/useTreatmentQuery";
import { OwnedSalonData } from "../../types/salon";
import {
  useCreateTreatmentMutation,
  useDeleteTreatmentMutation,
  useUpdateTreatmentMutation,
} from "../../hooks/queries/useTreatmentQuery";
import { STATIC_CATEGORIES } from "../../constants/categories";
import { useLanguage } from "../../hooks/useTranslation";

interface TreatmentEditorProps {
  salon: OwnedSalonData;
  treatment?: TreatmentData | null;
  onSave?: (treatment: Partial<TreatmentData>) => void;
  onDelete?: (treatmentId: string) => void;
  onCancel?: () => void;
}

const defaultTreatment: Partial<TreatmentData> = {
  name: "",
  price: 0,
  duration: 30,
  description: "",
  categoryKey: "",
  advancePayment: 0,
  subcategory: "",
  defaultContractLocale: "en",
  metadataJson: "{}",
};

const normalizeCategoryKey = (val?: string | null): string => {
  if (!val) return "";
  if (STATIC_CATEGORIES.some((c) => c.key === val)) return val;
  const found = STATIC_CATEGORIES.find(
    (c) => c.name.toLowerCase() === val.toLowerCase()
  );
  return found ? found.key : "";
};

const TreatmentEditor: React.FC<TreatmentEditorProps> = ({
  salon,
  treatment,
  onSave,
  onDelete,
  onCancel,
}) => {
  const { t } = useLanguage();
  const [form, setForm] = useState<Partial<TreatmentData>>(
    treatment || defaultTreatment
  );
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>("");
  const [priceStr, setPriceStr] = useState<string>(
    treatment?.price != null ? String(treatment.price) : ""
  );
  const [advancePaymentStr, setAdvancePaymentStr] = useState<string>(
    treatment?.advancePayment != null ? String(treatment.advancePayment) : ""
  );
  const [formErrors, setFormErrors] = useState<{
    price?: string;
    advancePayment?: string;
  }>({});

  const updateTreatmentMutation = useUpdateTreatmentMutation();
  const createTreatmentMutation = useCreateTreatmentMutation();
  const deleteTreatmentMutation = useDeleteTreatmentMutation();

  useEffect(() => {
    if (treatment) {
      setForm(treatment);
      setSelectedCategoryKey(normalizeCategoryKey(treatment.categoryKey));
      setPriceStr(treatment.price != null ? String(treatment.price) : "");
      setAdvancePaymentStr(
        treatment.advancePayment != null ? String(treatment.advancePayment) : ""
      );
    } else {
      setForm({ ...defaultTreatment, defaultContractLocale: "en" });
      setSelectedCategoryKey("");
      setPriceStr("");
      setAdvancePaymentStr("");
    }
  }, [treatment]);

  useEffect(() => {
    const trimmed = priceStr.trim();
    const parsed =
      trimmed === "" ? undefined : parseFloat(trimmed.replace(",", "."));
    setForm((prev) => ({
      ...prev,
      price: parsed !== undefined && !isNaN(parsed) ? parsed : undefined,
    }));
  }, [priceStr]);

  useEffect(() => {
    const trimmed = advancePaymentStr.trim();
    const parsed =
      trimmed === "" ? undefined : parseFloat(trimmed.replace(",", "."));
    setForm((prev) => ({
      ...prev,
      advancePayment:
        parsed !== undefined && !isNaN(parsed) ? parsed : undefined,
    }));
  }, [advancePaymentStr]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDelete = () => {
    if (!treatment || !treatment.id || !onDelete) return;
    deleteTreatmentMutation.mutate(
      { treatmentId: treatment.id },
      {
        onSuccess: () => {
          onDelete(treatment.id as string);
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: typeof formErrors = {};

    const priceTrim = priceStr.trim().replace(",", ".");
    const advanceTrim = advancePaymentStr.trim().replace(",", ".");

    const parsedPrice = priceTrim === "" ? NaN : parseFloat(priceTrim);
    const parsedAdvance = advanceTrim === "" ? NaN : parseFloat(advanceTrim);

    if (isNaN(parsedPrice)) {
      errors.price = t('invalid_price');
    } else if (parsedPrice < 0) {
      errors.price = t('invalid_price_negative');
    }

    if (isNaN(parsedAdvance)) {
      errors.advancePayment = t('invalid_advance');
    } else if (parsedAdvance < 0) {
      errors.advancePayment = t('invalid_advance_negative');
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const finalCategoryKey: string =
      normalizeCategoryKey(
        form.categoryKey ?? selectedCategoryKey ?? treatment?.categoryKey ?? ""
      ) || "default";

    const payload: CreateTreatmentRequest = {
      name: form.name ?? "",
      price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
      duration: form.duration ?? 30,
      description: form.description ?? "",
      categoryKey: finalCategoryKey,
      advancePayment: Number.isFinite(parsedAdvance) ? parsedAdvance : 0,
      subcategory: form.subcategory ?? "",
      defaultContractLocale: form.defaultContractLocale ?? "en",
      metadataJson: form.metadataJson ?? "{}",
    };

    if (treatment && treatment.id) {

      updateTreatmentMutation.mutate(
        {
          treatmentId: treatment.id,
          data: { ...treatment, ...payload, isActive: true } as any,
        },
        {
          onSuccess: (res) => {
            if (onSave) onSave((res as any) ?? payload);
          },
        }
      );
    } else {
      createTreatmentMutation.mutate(
        { salonId: salon.id, data: payload },
        {
          onSuccess: (res) => {
            if (onSave) onSave((res as any) ?? payload);
          },
        }
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-auto">
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          {treatment ? "Edit Treatment" : "Add Treatment"}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-gray-500"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('service_name')}
            </label>
            <input
              name="name"
              value={form.name || ""}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('category')}
            </label>
            <select
              name="categoryKey"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              value={selectedCategoryKey}
              onChange={(e) => {
                const key = normalizeCategoryKey(e.target.value);
                setSelectedCategoryKey(key);
                setForm((prev) => ({ ...prev, categoryKey: key }));
              }}
            >
              <option value="">{t('select_category')}</option>
              {STATIC_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('price_euro')}
            </label>
            <input
              type="text"
              inputMode="decimal"
              className="w-full border rounded px-3 py-2"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              onBlur={() => {
                const v = priceStr.replace(",", ".");
                const parts = v.split(".");
                const intPart = parts[0].replace(/[^\d]/g, "") || "0";
                const frac = parts[1] ? parts[1].replace(/[^\d]/g, "") : "";
                const normalized =
                  frac.length > 0 ? `${intPart}.${frac.slice(0, 2)}` : intPart;
                setPriceStr(normalized);
              }}
              placeholder="e.g. 35.00"
            />
            {formErrors.price && (
              <p className="mt-1 text-sm text-red-600">{formErrors.price}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('advance_payment_euro')}
            </label>
            <input
              name="advancePayment"
              type="text"
              inputMode="decimal"
              className="w-full border rounded px-3 py-2"
              value={advancePaymentStr}
              onChange={(e) => setAdvancePaymentStr(e.target.value)}
              onBlur={() => {
                const v = advancePaymentStr.replace(",", ".");
                const parts = v.split(".");
                const intPart = parts[0].replace(/[^\d]/g, "") || "0";
                const frac = parts[1] ? parts[1].replace(/[^\d]/g, "") : "";
                const normalized =
                  frac.length > 0 ? `${intPart}.${frac.slice(0, 2)}` : intPart;
                setAdvancePaymentStr(normalized);
              }}
              placeholder="e.g. 5.00"
            />
            {formErrors.advancePayment && (
              <p className="mt-1 text-sm text-red-600">
                {formErrors.advancePayment}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('duration_min')}
            </label>
            <input
              name="duration"
              type="number"
              min={1}
              value={form.duration ?? 30}
              onChange={handleChange as any}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('subcategory')}
            </label>
            <input
              name="subcategory"
              value={form.subcategory || ""}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('service_description')}
          </label>
          <textarea
            name="description"
            value={form.description || ""}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg min-h-[160px] resize-vertical"
            rows={6}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('default_contract_locale')}
            </label>
            <input
              name="defaultContractLocale"
              value={form.defaultContractLocale || "en"}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('metadata_json')}
            </label>
            <input
              name="metadataJson"
              value={form.metadataJson || "{}"}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg font-medium transition-colors bg-cal-orange text-white"
          >
            {treatment ? t('save_changes') : t('add_treatment')}
          </button>

          {treatment && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {t('delete')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TreatmentEditor;
