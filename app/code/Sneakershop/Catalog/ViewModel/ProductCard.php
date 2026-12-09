<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Model\Product;
use Magento\Framework\View\Element\Block\ArgumentInterface;

/**
 * Data the product cards share: the sizes a pair is in stock in (homepage, listing, "more" rail).
 */
class ProductCard implements ArgumentInterface
{
    /** @return string[] shoe sizes of the salable variants, in variant order */
    public function inStockSizes(Product $product): array
    {
        return array_values($this->sizeOptions($product)[1]);
    }

    /**
     * What the card's quick add posts: the size attribute id and the salable sizes (option id => label).
     * @return array{0: int, 1: array<int, string>}
     */
    public function sizeOptions(Product $product): array
    {
        if ($product->getTypeId() !== 'configurable') {
            return [0, []];
        }
        $sizes = [];
        foreach ($product->getTypeInstance()->getUsedProducts($product) as $child) {
            if ($child->isSalable()) {
                $sizes[(int)$child->getData('shoe_size')] = (string)$child->getAttributeText('shoe_size');
            }
        }
        return [(int)$product->getResource()->getAttribute('shoe_size')->getId(), $sizes];
    }
}
