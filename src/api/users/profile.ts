import { OwnedSalonData } from "../../types/salon";
import { api } from "../config/apiCall";

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  imageUrl: string | null;
  ownedSalonId: string;
  ownedSalon: OwnedSalonData;
}

export const fetchMyProfile = () => {
  return api.get<ProfileData>("/users/current-owner-profile");
};
