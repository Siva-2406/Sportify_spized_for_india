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
  const initialCategory = searchParams.get("category") || undefined;
  const initialSize = searchParams.get("size") || undefined;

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
    if (templateId || initialCategory || initialSize) {
      const tpl = templateId
        ? sportConfig.templates.find((t) => t.id === templateId) || sportConfig.templates[0]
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
    savedDesigns,
    templateId,
    initialCategory,
    initialSize,
    sportConfig,
    initialProduct
  ]);

  return (
    <CustomizerStudioShell
      key={`${sportConfig.slug}-${initialProduct.id}-${templateId || savedDesignId || initialCategory || "default"}`}
      sportConfig={sportConfig}
      initialProduct={initialProduct}
      initialSavedDesign={initialSavedDesign}
    />
  );
}
