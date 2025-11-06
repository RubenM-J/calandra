import { SetStateAction, useState } from "react";
import { DetailedSalonData, GeneralSalonData, UpdateSalonRequest } from "../../types/salon";
import { useUpdateSalonMutation } from "../../hooks/queries/useSalonQuery";
import { InformationCircleIcon } from "@heroicons/react/24/solid";

interface SalonInfoEditProps {
    tempSalon: GeneralSalonData;
    setTempSalon: React.Dispatch<SetStateAction<GeneralSalonData>>;
    originalSalon: DetailedSalonData;
}

export default function GeneralSalonEdits({ tempSalon, setTempSalon, originalSalon }: SalonInfoEditProps) {
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const { mutate: updateSalon } = useUpdateSalonMutation();
    const [formData, setFormData] = useState<GeneralSalonData>({
        name: tempSalon.name,
        description: tempSalon.description,
        address: tempSalon.address,
        postalCode: tempSalon.postalCode,
        city: tempSalon.city,
        stateOrProvince: tempSalon.stateOrProvince,
        country: tempSalon.country,
        longitude: tempSalon.longitude,
        latitude: tempSalon.latitude
    });

    const handleSave = () => {
        setTempSalon(({
            name: formData.name,
            description: formData.description,
            address: formData.address,
            postalCode: formData.postalCode,
            city: formData.city,
            stateOrProvince: formData.stateOrProvince,
            country: formData.country,
            longitude: formData.longitude,
            latitude: formData.latitude
        }));
        setIsEditing(false);
        const updateSalonRequest: UpdateSalonRequest = {
            name: formData.name,
            description: formData.description,
            hasSubscriptions: false,
            phoneNumber: originalSalon.phoneNumber,
            email: originalSalon.email,
            address: formData.address,
            city: formData.city,
            postalCode: formData.postalCode,
            stateOrProvince: formData.stateOrProvince,
            country: formData.country,
            longitude: originalSalon.location.longitude,
            latitude: originalSalon.location.latitude,
            openingHours: originalSalon.openingHours,
            policies: originalSalon.policies,
            socials: originalSalon.socials
        }
        console.log(updateSalonRequest);
        updateSalon({
            salonId: originalSalon.id,
            data: updateSalonRequest
        });
    }

    const handleCancel = () => {
        setFormData({
            name: originalSalon.name,
            description: originalSalon.description,
            address: originalSalon.location.address,
            postalCode: originalSalon.location.postalCode,
            city: originalSalon.location.city,
            stateOrProvince: originalSalon.location.stateOrProvince,
            country: originalSalon.location.country,
            longitude: originalSalon.location.longitude.toString(),
            latitude: originalSalon.location.latitude.toString()
        });
        setTempSalon({
            name: originalSalon.name,
            description: originalSalon.description,
            address: originalSalon.location.address,
            postalCode: originalSalon.location.postalCode,
            city: originalSalon.location.city,
            stateOrProvince: originalSalon.location.stateOrProvince,
            country: originalSalon.location.country,
            longitude: originalSalon.location.longitude.toString(),
            latitude: originalSalon.location.latitude.toString()
        });
        setIsEditing(false);
    }

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <InformationCircleIcon height={32} width={32} className={"text-cal-orange"} />
                    <span>General</span>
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
                    <div>
                        <label className="block text-sm mb-1">Salon name</label>
                        <input
                            type="text"
                            value={formData.name}
                            disabled={!isEditing}
                            onChange={(e) =>
                                setFormData((p) => ({ ...p, name: e.target.value }))
                            }
                            className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                            placeholder="Salon name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Salon description</label>
                        <textarea
                            rows={3}
                            value={formData.description}
                            disabled={!isEditing}
                            onChange={(e) =>
                                setFormData((p) => ({ ...p, description: e.target.value }))
                            }
                            className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                            placeholder="About your salon"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="font-medium">Address</h3>

                    <div className="flex gap-4">
                        <div className="flex-grow">
                            <label className="block text-sm mb-1">Street</label>
                            <input
                                type="text"
                                value={formData.address}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({ ...p, address: e.target.value }))
                                }
                                className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="Street"
                            />
                        </div>
                        <div className="w-24">
                            <label className="block text-sm mb-1">Nr.</label>
                            <input
                                type="text"
                                disabled={!isEditing}
                                className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="23"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-grow">
                            <label className="block text-sm mb-1">Place</label>
                            <input
                                type="text"
                                value={formData.city}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({ ...p, city: e.target.value }))
                                }
                                className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="Place"
                            />
                        </div>
                        <div className="w-32">
                            <label className="block text-sm mb-1">Zip</label>
                            <input
                                type="text"
                                value={formData.postalCode}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({ ...p, postalCode: e.target.value }))
                                }
                                className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="3500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Province</label>
                        <input
                            type="text"
                            value={formData.stateOrProvince}
                            disabled={!isEditing}
                            onChange={(e) =>
                                setFormData((p) => ({ ...p, stateOrProvince: e.target.value }))
                            }
                            className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                            placeholder="Province"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}