import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { CustomizerStudioShell, createInitialDesign } from "../../Customizer";
import { useUserLibrary } from "../../../hooks";

export function SportCustomizerView({ sportConfig }) {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const { savedDesigns } = useUserLibrary();

  const templateId = searchParams.get("template");
  const savedDesignId = searchParams.get("design") || searchParams.get("saved");

  const initialProduct = useMemo(() => {
    if (!productId) return sportConfig.products[0];
    return (
      sportConfig.products.find((p) => String(p.id) === String(productId)) ||
      sportConfig.products[0]
    );
  }, [sportConfig.products, productId]);

  const initialSavedDesign = useMemo(() => {
    if (savedDesignId) {
      const found = savedDesigns.find((d) => d.designId === savedDesignId);
      if (found) return found;
    }
    if (templateId) {
      const tpl = sportConfig.templates.find((t) => t.id === templateId);
      if (tpl) return createInitialDesign(sportConfig, initialProduct, tpl);
    }
    return null;
  }, [savedDesignId, savedDesigns, templateId, sportConfig, initialProduct]);

  return (
    <CustomizerStudioShell
      key={`${sportConfig.slug}-${initialProduct.id}-${templateId || savedDesignId || "default"}`}
      sportConfig={sportConfig}
      initialProduct={initialProduct}
      initialSavedDesign={initialSavedDesign}
    />
  );
}
