<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\Plugin;

use Magento\Catalog\Helper\Product\View;
use Magento\Catalog\Model\Product;
use Magento\Framework\Registry;
use Magento\Framework\View\Result\Page;

/**
 * Every colour of a model is its own product with the same name, so the tab title gets the colour:
 * "Samba OG Beige / Gum" instead of five times "Samba OG". A meta title set in the admin still wins.
 * Hooks the end of prepareAndRender, because Magento sets the title in its last (private) step.
 */
class ColourInTitle
{
    public function __construct(private Registry $registry)
    {
    }

    public function afterPrepareAndRender(View $subject, View $result, Page $resultPage): View
    {
        $product = $this->registry->registry('current_product');
        if ($product instanceof Product && !$product->getMetaTitle() && $product->getData('colorway')) {
            $resultPage->getConfig()->getTitle()->set($product->getName() . ' ' . $product->getData('colorway'));
        }
        return $result;
    }
}
