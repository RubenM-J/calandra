import { useState, useEffect, useRef } from "react";

export type Client = {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
};

type UseClientSearchProps = {
  clients: Client[];
  initialSelectedId?: string;
  onClientSelect: (phoneNumber: string) => void;
  databaseSearch: {
    databaseClient: Client | null;
    isDatabaseSearching: boolean;
    noDatabaseResult: boolean;
    searchDatabaseClient: (phoneNumber: string) => void;
    resetSearch: () => void;
  };
  onCreateClient?: () => void;
};

type UseClientSearchReturn = {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  showOptions: boolean;
  setShowOptions: (show: boolean) => void;
  filteredClients: Client[];
  selectedClient: Client | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  handleSelectClient: (client: Client) => void;
  handleInputFocus: () => void;
  handleInputBlur: () => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDatabaseSearch: () => void;
  displayValue: string;
  showSearchButton: boolean;
  showCreateOption: boolean;
  handleCreateClient: () => void;
};

export const useClientSearch = ({
  clients,
  initialSelectedId,
  onClientSelect,
  databaseSearch,
}: UseClientSearchProps): UseClientSearchReturn => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [shouldShowCreateOption, setShouldShowCreateOption] = useState(false);
  const [lastSearchedTerm, setLastSearchedTerm] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    databaseClient,
    noDatabaseResult,
    isDatabaseSearching,
    searchDatabaseClient,
    resetSearch,
  } = databaseSearch;

  // Initialize with selected client if provided
  useEffect(() => {
    if (initialSelectedId) {
      const client = clients.find((c) => c.phoneNumber === initialSelectedId);
      if (client) {
        setSelectedClient(client);
        setSearchTerm(
          `${client.firstName} ${client.lastName} (${client.phoneNumber})`
        );
      }
    }
  }, [initialSelectedId, clients]);

  // Handle database search result
  useEffect(() => {
    if (databaseClient && hasSearched) {
      setSelectedClient(databaseClient);
      setSearchTerm(
        `${databaseClient.firstName} ${databaseClient.lastName} (${databaseClient.phoneNumber})`
      );
      setShowOptions(false);
      onClientSelect(databaseClient.phoneNumber);
      setHasSearched(false);
      setShouldShowCreateOption(false);
      setLastSearchedTerm("");
    }
  }, [databaseClient, hasSearched, onClientSelect]);

  // Handle database search failure - show create option
  useEffect(() => {
    if (noDatabaseResult && hasSearched) {
      setShouldShowCreateOption(true);
      setLastSearchedTerm(searchTerm);
      setShowOptions(true); // Automatically show dropdown when create option becomes available
      setHasSearched(false);
    }
  }, [noDatabaseResult, hasSearched, searchTerm]);

  // Handle clicks outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Filter clients based on search term
  const filteredClients = clients.filter((client) => {
    if (!searchTerm) return true;

    const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
    const phone = client.phoneNumber.toLowerCase();
    const term = searchTerm.toLowerCase();

    return fullName.includes(term) || phone.includes(term);
  });

  // Determine if we should show search button
  const isPhoneNumber = /^[\d\s\-\+\(\)]+$/.test(searchTerm.trim());
  const hasLocalResults = filteredClients.length > 0;
  const showSearchButton =
    searchTerm.length > 0 &&
    isPhoneNumber &&
    !hasLocalResults &&
    !selectedClient &&
    !shouldShowCreateOption;

  // Show create option logic - more robust
  const showCreateOption =
    shouldShowCreateOption &&
    searchTerm === lastSearchedTerm &&
    searchTerm.length > 0 &&
    !selectedClient;

  // Determine if dropdown should be visible
  const shouldShowDropdown =
    showOptions &&
    (filteredClients.length > 0 ||
      showCreateOption ||
      isDatabaseSearching ||
      (searchTerm.length > 0 && !hasLocalResults && !showSearchButton));

  // Handle selecting a client from dropdown
  const handleSelectClient = (client: Client) => {
    setSelectedClient(client);
    setSearchTerm(
      `${client.firstName} ${client.lastName} (${client.phoneNumber})`
    );
    setShowOptions(false);
    onClientSelect(client.phoneNumber);
    setShouldShowCreateOption(false);
    setLastSearchedTerm("");

    // Return focus to the input
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Handle database search
  const handleDatabaseSearch = () => {
    if (isPhoneNumber && searchTerm.trim()) {
      const cleanPhone = searchTerm.replace(/[\s\-\(\)]/g, "");
      setHasSearched(true);
      searchDatabaseClient(cleanPhone);
    }
  };

  // Handle input focus
  const handleInputFocus = () => {
    setShowOptions(true);
  };

  // Handle input blur
  const handleInputBlur = () => {
    // We don't close dropdown here since we handle it in the click outside listener
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setHasSearched(false);

    // Reset create option if search term changes
    if (value !== lastSearchedTerm) {
      setShouldShowCreateOption(false);
      setLastSearchedTerm("");
    }

    // Reset database search when input changes
    if (databaseClient || noDatabaseResult) {
      resetSearch();
    }

    // If input is cleared, clear selection
    if (!value) {
      setSelectedClient(null);
      onClientSelect("");
      setShouldShowCreateOption(false);
      setLastSearchedTerm("");
    }

    setShowOptions(true);
  };

  // Handle create client action
  const handleCreateClient = () => {
    setShouldShowCreateOption(false);
    setShowOptions(false);
    setLastSearchedTerm("");
  };

  // Compute display value
  const displayValue = selectedClient
    ? `${selectedClient.firstName} ${selectedClient.lastName} (${selectedClient.phoneNumber})`
    : searchTerm;

  return {
    searchTerm,
    setSearchTerm,
    showOptions: shouldShowDropdown,
    setShowOptions,
    filteredClients,
    selectedClient,
    inputRef,
    dropdownRef,
    handleSelectClient,
    handleInputFocus,
    handleInputBlur,
    handleInputChange,
    handleDatabaseSearch,
    displayValue,
    showSearchButton,
    showCreateOption,
    handleCreateClient,
  };
};
