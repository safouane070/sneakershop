<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\Plugin;

use Magento\Catalog\Model\Product\Configuration\Item\ItemInterface;
use Magento\Catalog\Model\ResourceModel\Product as ProductResource;
use Magento\Catalog\Helper\Product\Configuration;

/**
 * Every model comes in several colours, but a cart line only said "Samba OG · Maat 41".
 * The colour goes first in the options (after the configurable plugin adds the size), so the drawer, the cart
 * and the checkout summary all show it.
 */
class ColourOption
{
    public function __construct(private readonly ProductResource $productResource)
    {
    }

    public function afterGetOptions(Configuration $subject, array $options, ItemInterface $item): array
    {
        $product = $item->getProduct();
        $colour = (string)($product->getData('colorway')
            ?: $this->productResource->getAttributeRawValue((int)$product->getId(), 'colorway', (int)$product->getStoreId()));
        if ($colour === '') {
            return $options;
        }
        array_unshift($options, ['label' => (string)__('Kleur'), 'value' => $colour]);
        return $options;
    }
}
