import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { storageService } from "../services";
import { designApi } from "../services/designApi";
import { soundManager } from "../services/sound/SoundManager";
import { useAuth } from "./AuthContext";

const UserLibraryContext = createContext(null);
export function UserLibraryProvider({ children }) {
  const { user } = useAuth();
  return <ScopedUserLibraryProvider key={`${user?.id ?? "guest"}:${user?.role ?? "guest"}`} accountId={user?.id ?? "guest"} cloud={user?.role === "customer"}>{children}</ScopedUserLibraryProvider>;
}
function ScopedUserLibraryProvider({ children, accountId, cloud }) {
  const DESIGNS_KEY = `sportify-designs-${accountId}`;
  const WISHLIST_KEY = `sportify-wishlist-${accountId}`;
  const ADDRESSES_KEY = `sportify-addresses-${accountId}`;
  const ENQUIRIES_KEY = `sportify-enquiries-${accountId}`;
  const [localDesigns, setLocalDesigns] = useState(() => storageService.get(DESIGNS_KEY, []));
  const [remoteDesigns, setRemoteDesigns] = useState([]);
  const [designsLoading, setDesignsLoading] = useState(cloud);
  const [designsError, setDesignsError] = useState("");
  const [designBusy, setDesignBusy] = useState(false);
  const lock = useRef(false);
  const generation = useRef(0);
  const [wishlist, setWishlist] = useState(() => storageService.get(WISHLIST_KEY, []));
  const [savedAddresses, setSavedAddresses] = useState(() => storageService.get(ADDRESSES_KEY, []));
  const [bulkEnquiries, setBulkEnquiries] = useState(() => storageService.get(ENQUIRIES_KEY, []));
  useEffect(() => { storageService.set(WISHLIST_KEY, wishlist); }, [WISHLIST_KEY, wishlist]);
  useEffect(() => { storageService.set(ADDRESSES_KEY, savedAddresses); }, [ADDRESSES_KEY, savedAddresses]);
  useEffect(() => { storageService.set(ENQUIRIES_KEY, bulkEnquiries); }, [ENQUIRIES_KEY, bulkEnquiries]);
  const refreshDesigns = useCallback(async () => {
    if (!cloud || lock.current) return;
    lock.current = true;
    const token = ++generation.current;
    setDesignsLoading(true); setDesignsError("");
    try {
      const result = await designApi.list();
      if (!Array.isArray(result?.designs)) throw new Error("Invalid design response.");
      if (token === generation.current) setRemoteDesigns(result.designs);
    } catch (e) { if (token === generation.current) setDesignsError(e.message); }
    finally { if (token === generation.current) { lock.current = false; setDesignsLoading(false); } }
  }, [cloud]);
  useEffect(() => { refreshDesigns(); return () => { generation.current++; lock.current = false; }; }, [refreshDesigns]);
  const mutate = async (operation) => {
    if (lock.current) throw new Error("Please wait for the current design operation.");
    lock.current = true; setDesignBusy(true);
    try { return await operation(); }
    finally { lock.current = false; setDesignBusy(false); }
  };
  const upsert = (result) => {
    const entry = result?.design;
    if (!entry?.designId) throw new Error("Invalid saved design response.");
    setRemoteDesigns(prev => [entry, ...prev.filter(d => d.designId !== entry.designId)]);
    return entry;
  };
  const writeLocal = next => { storageService.set(DESIGNS_KEY, next); setLocalDesigns(next); };
  const saveDesign = async payload => mutate(async () => {
    if (cloud) {
      if (payload.designId && !remoteDesigns.some(d => d.designId === payload.designId)) throw new Error("Saved design unavailable. Refresh your library first.");
      const saved = upsert(await (payload.designId ? designApi.update(payload.designId, payload) : designApi.create(payload)));
      soundManager.play("saveDesign");
      return saved;
    }
    const entry = { ...payload, designId: payload.designId || crypto.randomUUID(), savedAt: new Date().toISOString() };
    writeLocal([entry, ...localDesigns.filter(d => d.designId !== entry.designId)]);
    soundManager.play("saveDesign");
    return entry;
  });
  const duplicateDesign = async id => mutate(async () => {
    if (cloud) return upsert(await designApi.duplicate(id));
    const target = localDesigns.find(d => d.designId === id);
    if (!target) throw new Error("Design not found.");
    const entry = { ...target, designId: crypto.randomUUID(), title: `${target.title || target.productName} (Copy)`, savedAt: new Date().toISOString() };
    writeLocal([entry, ...localDesigns]); return entry;
  });
  const deleteDesign = async id => mutate(async () => {
    if (cloud) {
      const result = await designApi.remove(id);
      if (!result?.ok) throw new Error("Deletion not confirmed.");
      setRemoteDesigns(prev => prev.filter(d => d.designId !== id));
    } else writeLocal(localDesigns.filter(d => d.designId !== id));
    return true;
  });
  const submitDesign = async id => mutate(async () => {
    if (!cloud) throw new Error("Customer login required.");
    return upsert(await designApi.submit(id));
  });
  const importLocalDesign = async id => mutate(async () => {
    if (!cloud) throw new Error("Customer login required.");
    const entry = localDesigns.find(d => d.designId === id);
    if (!entry) throw new Error("Local draft not found.");
    const { designId: _designId, ...payload } = entry;
    return upsert(await designApi.create(payload));
  });
  const toggleWishlist = useCallback(productId => setWishlist(prev => {
    const exists = prev.includes(productId);
    soundManager.play(exists ? "wishlistRemove" : "wishlistAdd");
    return exists ? prev.filter(id => id !== productId) : [productId, ...prev];
  }), []);
  const addAddress = useCallback(address => {
    const entry = { ...address, id: address.id || crypto.randomUUID(), createdAt: new Date().toISOString() };
    setSavedAddresses(prev => [entry, ...prev]); return entry;
  }, []);
  const deleteAddress = useCallback(id => setSavedAddresses(prev => prev.filter(a => a.id !== id)), []);
  const addBulkEnquiry = useCallback(enquiry => {
    const entry = { ...enquiry, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setBulkEnquiries(prev => [entry, ...prev]); return entry;
  }, []);
  return <UserLibraryContext.Provider value={{ savedDesigns: cloud ? remoteDesigns : localDesigns, legacyLocalDesigns: cloud ? localDesigns : [], cloudDesigns: cloud, designsLoading, designsError, designBusy, refreshDesigns, importLocalDesign, saveDesign, duplicateDesign, deleteDesign, submitDesign, wishlist, savedAddresses, bulkEnquiries, toggleWishlist, addAddress, deleteAddress, addBulkEnquiry }}>{children}</UserLibraryContext.Provider>;
}
export function useUserLibrary() {
  const ctx = useContext(UserLibraryContext);
  if (!ctx) throw new Error("useUserLibrary must be used within UserLibraryProvider");
  return ctx;
}