<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Helper\Image;
use Magento\Catalog\Model\Product;
use Magento\Framework\Registry;
use Magento\Framework\UrlInterface;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Framework\View\Page\Config;
use Magento\Store\Model\StoreManagerInterface;

/**
 * Open Graph tags, so a shared link shows the page's title, text and (on a product) its photo and price.
 * Replaces Magento's own product tags, which take the (empty) short description.
 */
class SocialMeta implements ArgumentInterface
{
    public function __construct(
        private Config $pageConfig,
        private Registry $registry,
        private Image $image,
        private UrlInterface $url,
        private StoreManagerInterface $storeManager,
        private \Magento\Framework\View\Asset\Repository $assets
    ) {
    }

    /** @return array<string,string> og property => content, empty values left out */
    public function tags(): array
    {
        $product = $this->registry->registry('current_product');
        $isProduct = $product instanceof Product;
        return array_filter([
            'og:type' => $isProduct ? 'product' : 'website',
            'og:title' => $this->pageConfig->getTitle()->get(),
            'og:description' => (string)$this->pageConfig->getDescription(),
            'og:url' => $this->url->getCurrentUrl(),
            'og:image' => $isProduct ? $this->image->init($product, 'product_page_image_large')->getUrl()
                : $this->assets->getUrl('images/mood/court.webp'), // every other page shares the shop's own picture
            'product:price:amount' => $isProduct
                ? (string)$product->getPriceInfo()->getPrice('final_price')->getAmount()->getValue() : '',
            'product:price:currency' => $isProduct ? $this->storeManager->getStore()->getCurrentCurrencyCode() : '',
        ]);
    }
}
