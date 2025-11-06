import { Dispatch, SetStateAction, useState } from "react";
import { DetailedSalonData, SalonContactData, UpdateSalonRequest } from "../../types/salon";
import { useUpdateSalonMutation } from "../../hooks/queries/useSalonQuery";
import { EnvelopeIcon } from "@heroicons/react/24/solid";
import FACEBOOK_ICON_SVG from "../../assets/svgs/Facebook_icon.svg";
import INSTAGRAM_ICON_SVG from "../../assets/svgs/Instagram.svg";
import X_ICON_SVG from "../../assets/svgs/X_logo.svg";
import TIKTOK_ICON_SVG from "../../assets/svgs/tiktok-color-icon.svg";

interface ContactEditProps {
    tempSalon: SalonContactData;
    setTempSalon: Dispatch<SetStateAction<SalonContactData>>;
    originalSalon: DetailedSalonData;
}

export default function ContactEdits({ tempSalon, setTempSalon, originalSalon }: ContactEditProps) {
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const { mutate: updateSalon } = useUpdateSalonMutation();
    const [formData, setFormData] = useState<typeof tempSalon>({
        email: originalSalon.email,
        phoneNumber: originalSalon.phoneNumber,
        socials: originalSalon.socials
    });

    const handleSave = () => {
        setTempSalon(({
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            socials: formData.socials
        }));
        setIsEditing(false);
        const updateSalonRequest: UpdateSalonRequest = {
            name: originalSalon.name,
            description: originalSalon.description,
            hasSubscriptions: false,
            phoneNumber: formData.phoneNumber,
            email: formData.email,
            address: originalSalon.location.address,
            city: originalSalon.location.city,
            postalCode: originalSalon.location.postalCode,
            stateOrProvince: originalSalon.location.stateOrProvince,
            country: originalSalon.location.country,
            longitude: originalSalon.location.longitude,
            latitude: originalSalon.location.latitude,
            openingHours: originalSalon.openingHours,
            policies: originalSalon.policies,
            socials: formData.socials
        }
        console.log(updateSalonRequest);
        updateSalon({
            salonId: originalSalon.id,
            data: updateSalonRequest
        });
    }

    const handleCancel = () => {
        setFormData({
            email: originalSalon.email,
            phoneNumber: originalSalon.phoneNumber,
            socials: originalSalon.socials
        });
        setTempSalon({
            email: originalSalon.email,
            phoneNumber: originalSalon.phoneNumber,
            socials: originalSalon.socials
        });
        setIsEditing(false);
    }

    return (
        <section className="space-y-4">

            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <EnvelopeIcon width={32} height={32} className={"text-cal-orange"} />
                    <span>Contact</span>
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
                    <h4 className="text-m font-semibold">General contact info</h4>
                    <div>
                        <label className="block text-sm mb-1">Email</label>
                        <input
                            type="text"
                            value={formData.email}
                            disabled={!isEditing}
                            onChange={(e) =>
                                setFormData((p) => ({ ...p, email: e.target.value }))
                            }
                            className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                            placeholder="Email"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">PhoneNumber</label>
                        <input
                            type="text"
                            value={formData.phoneNumber}
                            disabled={!isEditing}
                            onChange={(e) =>
                                setFormData((p) => ({ ...p, phoneNumber: e.target.value }))
                            }
                            className={`w-full rounded-md border border-gray-300 px-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                            placeholder="Phone number"
                        />
                    </div>

                    <h4 className="text-m font-semibold">Socials</h4>
                    <div>
                        <label className="block text-sm mb-1">Facebook</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <img src={FACEBOOK_ICON_SVG} height={20} width={20} />
                            </div>
                            <input
                                type="text"
                                value={formData.socials.facebook || ''}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({
                                        ...p,
                                        socials: {
                                            ...p.socials,
                                            facebook: e.target.value
                                        }
                                    }))
                                }
                                className={`w-full rounded-md border border-gray-300 pl-11 pr-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="Facebook"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Instagram</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <img src={INSTAGRAM_ICON_SVG} height={20} width={20} />
                            </div>
                            <input
                                type="text"
                                value={formData.socials.instagram || ''}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({
                                        ...p,
                                        socials: {
                                            ...p.socials,
                                            instagram: e.target.value
                                        }
                                    }))
                                }
                                className={`w-full rounded-md border border-gray-300 pl-11 pr-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="Instagram"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">TikTok</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <img src={TIKTOK_ICON_SVG} height={20} width={20} />
                            </div>
                            <input
                                type="text"
                                value={formData.socials.tikTok || ''}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({
                                        ...p,
                                        socials: {
                                            ...p.socials,
                                            tikTok: e.target.value
                                        }
                                    }))
                                }
                                className={`w-full rounded-md border border-gray-300 pl-11 pr-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="TikTok"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Twitter</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <img src={X_ICON_SVG} height={20} width={20} />
                            </div>
                            <input
                                type="text"
                                value={formData.socials.twitter || ''}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setFormData((p) => ({
                                        ...p,
                                        socials: {
                                            ...p.socials,
                                            twitter: e.target.value
                                        }
                                    }))
                                }
                                className={`w-full rounded-md border border-gray-300 pl-11 pr-3 py-2 ${isEditing ? "bg-white" : "bg-gray-100"}`}
                                placeholder="Twitter"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}