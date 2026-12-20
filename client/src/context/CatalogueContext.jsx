import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback
} from "react";

import { catalogueApi } from "../services/catalogueApi";
import {
  ALL_CATALOG_PRODUCTS,
  ALL_SPORTS
} from "../features/Sports";

const CatalogueContext = createContext(null);

export function CatalogueProvider({ children }) {
  const [liveProducts, setLiveProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [revision, setRevision] = useState(0);

  const refreshCatalogue = useCallback(() => {
    setReady(false);
    setLoading(true);
    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setReady(false);
    setError("");

    catalogueApi
      .getProducts(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        if (
          !Array.isArray(data?.products) ||
          data.products.some(
            (product) =>
              typeof product.id !== "string" ||
              typeof product.price !== "number" ||
              !Number.isFinite(product.price) ||
              product.price < 0
          )
        ) {
          throw new Error("Invalid catalogue response.");
        }

        setLiveProducts(data.products);
        setReady(true);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        setLiveProducts([]);
        setReady(false);
        setError(
          err.message || "Unable to load catalogue."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [revision]);

  const products = useMemo(() => {
    if (!ready) return [];

    const liveMap = new Map(
      liveProducts.map((product) => [
        product.id,
        product
      ])
    );

    return ALL_CATALOG_PRODUCTS
      .filter((product) => liveMap.has(product.id))
      .map((product) => ({
        ...product,
        price: liveMap.get(product.id).price,
        isActive: true
      }));
  }, [liveProducts, ready]);

  const sports = useMemo(() => {
    return ALL_SPORTS.map((sport) => ({
      ...sport,
      products: products.filter(
        (product) => product.sportSlug === sport.slug
      )
    }));
  }, [products]);

  const getProductById = useCallback(
    (productId) =>
      products.find(
        (product) => product.id === productId
      ) || null,
    [products]
  );

  const getSportBySlug = useCallback(
    (slug) =>
      sports.find(
        (sport) => sport.slug === slug
      ) || null,
    [sports]
  );

  return (
    <CatalogueContext.Provider
      value={{
        products,
        sports,
        loading,
        error,
        ready,
        refreshCatalogue,
        getProductById,
        getSportBySlug
      }}
    >
      {children}
    </CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const context = useContext(CatalogueContext);

  if (!context) {
    throw new Error(
      "useCatalogue must be used within CatalogueProvider"
    );
  }

  return context;
}