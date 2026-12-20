import {
  calculateDesignPricing
} from "../features/Customizer/store/customizerStore";

export function repriceCartItem(item, getProductById) {
  const product = getProductById(item.catalogProductId);

  if (
    !product ||
    !item.designSnapshot ||
    item.designSnapshot.productId !== product.id
  ) {
    return {
      ...item,
      unavailable: true,
      priceChanged: false
    };
  }

  const designSnapshot = {
    ...item.designSnapshot,
    basePrice: product.price,
    quantity: item.quantity
  };

  const pricing = calculateDesignPricing(designSnapshot);

  const previousTotal = Math.round(
    item.unitPrice * item.quantity * 100
  ) / 100;

  return {
    ...item,
    designSnapshot,
    quantity: pricing.effectiveQuantity,
    unitPrice: pricing.unitPrice,
    totalPrice: pricing.estimatedTotal,
    unavailable: false,
    priceChanged:
      previousTotal !== pricing.estimatedTotal
  };
}