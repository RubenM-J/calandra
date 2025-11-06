import { useQuery } from "@tanstack/react-query";
import apiClient from "../../api/config/apiClient";
import { OwnedSalonData } from "../../types/salon";

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  imageUrl: string | null;
  ownedSalon: OwnedSalonData;
}

export function useProfile() {
  return useQuery<ProfileData, Error>({
    queryKey: ["profile"],
    queryFn: async () => {
      const response = await apiClient.get<ProfileData>(
        "/users/current-owner-profile"
      );
      return response.data;
    },
    retry: (failureCount, error) => {
      if ((error as any)?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
    refetchOnWindowFocus: false,
  });
}
