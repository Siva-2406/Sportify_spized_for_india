import { useMemo, useState } from "react";
import {
  Link,
  useParams,
  useSearchParams
} from "react-router-dom";

import {
  CustomizerStudioShell,
  createInitialDesign
} from "../../Customizer";

import {
  useUserLibrary,
  useCatalogue
} from "../../../hooks";

export function SportCustomizerView({
  sportConfig: staticSportConfig
}) {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const { savedDesigns, designsLoading, designsError, refreshDesigns } = useUserLibrary();

  const {
    getSportBySlug,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();

  const sportConfig = getSportBySlug(
    staticSportConfig.slug
  );

  const templateId = searchParams.get("template");

  const savedDesignId =
    searchParams.get("design") ||
    searchParams.get("saved");

  const initialCategory =
    searchParams.get("category") || undefined;

  const initialSize =
    searchParams.get("size") || undefined;

  const savedDesign = useMemo(() => {
    if (!savedDesignId) return null;

    return savedDesigns.find(
      (d) => d.designId === savedDesignId
    ) || null;
  }, [savedDesignId, savedDesigns]);

  const initialProduct = useMemo(() => {
    if (!sportConfig?.products.length) return null;

    const requestedId =
      savedDesign?.productId || productId;

    if (!requestedId) {
      return sportConfig.products[0];
    }

    return sportConfig.products.find(
      (p) => p.id === requestedId
    ) || null;
  }, [sportConfig, productId, savedDesign]);

  const initialSavedDesign = useMemo(() => {
    if (!initialProduct || !sportConfig) return null;

    if (savedDesignId) {
      if (
        !savedDesign ||
        savedDesign.productId !== initialProduct.id ||
        savedDesign.sportSlug !== sportConfig.slug
      ) {
        return null;
      }

      return {
        ...savedDesign,
        basePrice: initialProduct.price
      };
    }

    if (templateId || initialCategory || initialSize) {
      const tpl = templateId
        ? sportConfig.templates.find(
            (t) => t.id === templateId
          ) || sportConfig.templates[0]
        : sportConfig.templates[0];

      return createInitialDesign(
        sportConfig,
        initialProduct,
        tpl,
        initialCategory,
        initialSize
      );
    }

    return null;
  }, [
    savedDesignId,
    savedDesign,
    templateId,
    initialCategory,
    initialSize,
    sportConfig,
    initialProduct
  ]);

  if (savedDesignId && (designsLoading || designsError)) {
    return <div className="si-container si-section"><div className="si-card si-empty-box">
      <p role={designsError ? "alert" : "status"}>{designsError || "Loading saved design..."}</p>
      {designsError && <button type="button" className="si-btn si-btn-primary" onClick={refreshDesigns}>Retry</button>}
    </div></div>;
  }

  if (loading || error) {
    return (
      <div className="si-container si-section">
        <div className="si-card si-empty-box">
          <p role={error ? "alert" : "status"}>
            {error || "Loading live customizer catalogue..."}
          </p>

          {error && (
            <button
              type="button"
              className="si-btn si-btn-primary"
              onClick={refreshCatalogue}
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  if (
    !sportConfig ||
    !initialProduct ||
    (savedDesignId && !initialSavedDesign)
  ) {
    return (
      <div className="si-container si-section">
        <div className="si-card si-empty-box">
          <h2>Product or design unavailable</h2>

          <p>
            This product or saved design is currently
            unavailable for customization.
          </p>

          <Link
            to="/products"
            className="si-btn si-btn-primary"
          >
            Browse Available Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <StableCustomizer
      key={[
        sportConfig.slug,
        savedDesignId ? "saved" : initialProduct.id,
        templateId,
        savedDesignId,
        initialCategory,
        initialSize
      ].join("-")}
      sportConfig={sportConfig}
      initialProduct={initialProduct}
      initialSavedDesign={initialSavedDesign}
    />
  );
}

function StableCustomizer({ initialSavedDesign, initialProduct, sportConfig }) {
  const [initial] = useState(() => initialSavedDesign || createInitialDesign(sportConfig, initialProduct, sportConfig.templates[0]));
  return <CustomizerStudioShell sportConfig={sportConfig} initialProduct={initialProduct} initialSavedDesign={initial} />;
}