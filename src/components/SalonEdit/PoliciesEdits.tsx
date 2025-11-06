import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { DetailedSalonData, PoliciesData } from "../../types/salon";
import { InformationCircleIcon } from "@heroicons/react/24/solid";

interface PoliciesEditsProps {
  policies: PoliciesData;
  setPolicies: Dispatch<SetStateAction<PoliciesData>>;
  originalSalon: DetailedSalonData;
}

function humanizeKey(k: string) {
  return k
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export default function PoliciesEdits({
  policies,
  setPolicies,
}: PoliciesEditsProps) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<PoliciesData>(policies);

  useEffect(() => {
    setFormData(policies);
  }, [policies]);

  const handleSave = () => {
    // propagate updated policies up
    setPolicies(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(policies);
    setIsEditing(false);
  };

  const updateField = (key: string, value: any) => {
    setFormData((s) => ({ ...s, [key]: value }));
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <InformationCircleIcon
            width={32}
            height={32}
            className={"text-cal-orange"}
          />
          <span>Policies</span>
        </h2>
        {isEditing ? (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="py-1 px-4 rounded-full bg-orange-500 text-white font-semibold"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="py-1 px-4 rounded-full bg-neutral-200 font-semibold"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="py-1 px-4 rounded-full bg-orange-100 text-orange-600 font-semibold"
          >
            Edit
          </button>
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          {Object.entries(formData ?? {}).length === 0 ? (
            <div className="text-gray-500">No policies configured.</div>
          ) : (
            Object.entries(formData).map(([key, val]) => {
              const label = humanizeKey(key);
              const valueType = typeof val;

              // strings -> textarea, boolean -> checkbox, number -> number input, others -> textarea
              if (valueType === "string") {
                return (
                  <div key={key}>
                    <label className="block text-sm mb-1">{label}</label>
                    <textarea
                      rows={4}
                      className="w-full px-3 py-2 border rounded"
                      value={val as string}
                      onChange={(e) => updateField(key, e.target.value)}
                      readOnly={!isEditing}
                    />
                  </div>
                );
              }

              if (valueType === "boolean") {
                return (
                  <div key={key} className="flex items-center gap-3">
                    <label className="text-sm">{label}</label>
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => updateField(key, e.target.checked)}
                      disabled={!isEditing}
                    />
                  </div>
                );
              }

              if (valueType === "number") {
                return (
                  <div key={key}>
                    <label className="block text-sm mb-1">{label}</label>
                    <input
                      type="number"
                      className="w-32 px-2 py-1 border rounded"
                      value={String(val)}
                      onChange={(e) =>
                        updateField(key, Number(e.target.value || 0))
                      }
                      readOnly={!isEditing}
                    />
                  </div>
                );
              }

              // fallback: JSON textarea
              return (
                <div key={key}>
                  <label className="block text-sm mb-1">{label}</label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 border rounded font-mono text-xs"
                    value={JSON.stringify(val, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        updateField(key, parsed);
                      } catch {
                        // keep raw string until valid JSON
                        updateField(key, e.target.value);
                      }
                    }}
                    readOnly={!isEditing}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
