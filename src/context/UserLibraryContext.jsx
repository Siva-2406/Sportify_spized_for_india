import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { storageService } from "../services";

const DESIGNS_KEY = "sportify-india-saved-designs";
const WISHLIST_KEY = "sportify-india-wishlist";
const ADDRESSES_KEY = "sportify-india-addresses";
const ENQUIRIES_KEY = "sportify-india-bulk-enquiries";

const UserLibraryContext = createContext(null);

export function UserLibraryProvider({ children }) {
  const [savedDesigns, setSavedDesigns] = useState(() =>
    storageService.get(DESIGNS_KEY, [])
  );
  const [wishlist, setWishlist] = useState(() =>
    storageService.get(WISHLIST_KEY, [])
  );
  const [savedAddresses, setSavedAddresses] = useState(() =>
    storageService.get(ADDRESSES_KEY, [])
  );
  const [bulkEnquiries, setBulkEnquiries] = useState(() =>
    storageService.get(ENQUIRIES_KEY, [])
  );

  useEffect(() => {
    storageService.set(DESIGNS_KEY, savedDesigns);
  }, [savedDesigns]);

  useEffect(() => {
    storageService.set(WISHLIST_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    storageService.set(ADDRESSES_KEY, savedAddresses);
  }, [savedAddresses]);

  useEffect(() => {
    storageService.set(ENQUIRIES_KEY, bulkEnquiries);
  }, [bulkEnquiries]);

  const saveDesign = useCallback((designPayload) => {
    const entry = {
      ...designPayload,
      designId: designPayload.designId || crypto.randomUUID(),
      savedAt: new Date().toISOString()
    };
    setSavedDesigns((prev) => {
      const idx = prev.findIndex((d) => d.designId === entry.designId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    return entry;
  }, []);

  const duplicateDesign = useCallback((designId) => {
    setSavedDesigns((prev) => {
      const target = prev.find((d) => d.designId === designId);
      if (!target) return prev;
      const copy = {
        ...target,
        designId: crypto.randomUUID(),
        title: `${target.title || target.productName} (Copy)`,
        savedAt: new Date().toISOString()
      };
      return [copy, ...prev];
    });
  }, []);

  const deleteDesign = useCallback((designId) => {
    setSavedDesigns((prev) => prev.filter((d) => d.designId !== designId));
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [productId, ...prev]
    );
  }, []);

  const addAddress = useCallback((address) => {
    const entry = {
      ...address,
      id: address.id || crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setSavedAddresses((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const deleteAddress = useCallback((id) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addBulkEnquiry = useCallback((enquiry) => {
    const entry = {
      ...enquiry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setBulkEnquiries((prev) => [entry, ...prev]);
    return entry;
  }, []);

  return (
    <UserLibraryContext.Provider
      value={{
        savedDesigns,
        wishlist,
        savedAddresses,
        bulkEnquiries,
        saveDesign,
        duplicateDesign,
        deleteDesign,
        toggleWishlist,
        addAddress,
        deleteAddress,
        addBulkEnquiry
      }}
    >
      {children}
    </UserLibraryContext.Provider>
  );
}

export function useUserLibrary() {
  const ctx = useContext(UserLibraryContext);
  if (!ctx) throw new Error("useUserLibrary must be used within UserLibraryProvider");
  return ctx;
}
