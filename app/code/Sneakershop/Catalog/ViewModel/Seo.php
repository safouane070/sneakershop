<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Model\Product;
use Magento\Cms\Model\Page;
use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\App\Request\Http;
use Magento\Framework\Registry;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Store\Api\Data\StoreInterface;
use Magento\Store\Model\ScopeInterface;
use Magento\Store\Model\StoreManagerInterface;
use Magento\UrlRewrite\Model\UrlFinderInterface;
use Magento\UrlRewrite\Service\V1\Data\UrlRewrite;

/**
 * Search-engine head tags Magento leaves out: hreflang between the nine stores, a canonical on the home and
 * content pages (products and categories get Magento's own), and Product + Offer data on a product page.
 */
class Seo implements ArgumentInterface
{
    public function __construct(
        private readonly Http $request,
        private readonly StoreManagerInterface $storeManager,
        private readonly ScopeConfigInterface $config,
        private readonly UrlFinderInterface $urlFinder,
        private readonly Registry $registry,
        private readonly Page $page,
        private readonly Reviews $reviews
    ) {
    }

    /** @return array<string,string> hreflang => URL of this page in every store, plus x-default (the Dutch store) */
    public function alternates(): array
    {
        $out = [];
        foreach ($this->storeManager->getStores() as $store) {
            if ($store->isActive() && ($url = $this->urlIn($store))) {
                $out[$this->lang($store)] = $url;
            }
        }
        if (count($out) < 2) {
            return [];
        }
        $default = $this->storeManager->getDefaultStoreView();
        $out['x-default'] = $out[$this->lang($default)] ?? reset($out);
        return $out;
    }

    /** Canonical for the pages Magento gives none: the home (without query) and content pages */
    public function canonical(): string
    {
        return match ($this->request->getFullActionName()) {
            'cms_index_index' => $this->storeManager->getStore()->getBaseUrl(),
            'cms_page_view' => strtok($this->storeManager->getStore()->getCurrentUrl(false), '?'),
            default => '',
        };
    }

    /** schema.org Product with its offer, as JSON, or '' off a product page */
    public function productJson(array $extra = []): string
    {
        $product = $this->registry->registry('current_product');
        if (!$product instanceof Product) {
            return '';
        }
        $store = $this->storeManager->getStore();
        $images = [];
        foreach ($product->getMediaGalleryImages() ?? [] as $image) {
            $images[] = (string)$image->getUrl();
        }
        $data = array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => (string)$product->getName(),
            'sku' => (string)$product->getSku(),
            'image' => $images,
            'description' => trim(strip_tags((string)($product->getData('short_description') ?: $product->getData('description')))),
            'color' => (string)$product->getData('colorway'),
            'brand' => $product->getData('sneaker_brand') ? ['@type' => 'Brand', 'name' => (string)$product->getData('sneaker_brand')] : null,
            'offers' => [
                '@type' => 'Offer',
                'url' => (string)$product->getProductUrl(),
                'priceCurrency' => $store->getCurrentCurrencyCode(),
                'price' => number_format((float)$product->getPriceInfo()->getPrice('final_price')->getAmount()->getValue(), 2, '.', ''),
                'availability' => 'https://schema.org/' . ($product->isSaleable() ? 'InStock' : 'OutOfStock'),
                'itemCondition' => 'https://schema.org/NewCondition',
            ],
            'aggregateRating' => ($r = $this->reviews->summary($product))
                ? ['@type' => 'AggregateRating', 'ratingValue' => $r['stars'], 'bestRating' => 5, 'reviewCount' => $r['count']]
                : null,
        ] + $extra);
        return (string)json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
    }

    private function lang(StoreInterface $store): string
    {
        $locale = (string)$this->config->getValue('general/locale/code', ScopeInterface::SCOPE_STORE, $store->getId());
        return strtok($locale, '_'); // language only: every store sells into the same countries, so en-US or ar-SA would claim a region it does not serve
    }

    private function urlIn(StoreInterface $store): ?string
    {
        $id = (int)$store->getId();
        switch ($this->request->getFullActionName()) {
            case 'cms_index_index':
                return $store->getBaseUrl();
            case 'catalog_product_view':
                return $this->entityUrl('product', (int)$this->request->getParam('id'), $store);
            case 'catalog_category_view':
                return $this->entityUrl('category', (int)$this->request->getParam('id'), $store);
            case 'cms_page_view':
                $path = $this->pagePath((string)$this->page->getIdentifier(), $id);
                return $path === null ? null : $store->getBaseUrl() . $path;
        }
        return null;
    }

    /** The entity's own URL in that store (the rewrite without a category in its path) */
    private function entityUrl(string $type, int $entityId, StoreInterface $store): ?string
    {
        foreach ($this->urlFinder->findAllByData([
            UrlRewrite::ENTITY_TYPE => $type,
            UrlRewrite::ENTITY_ID => $entityId,
            UrlRewrite::STORE_ID => (int)$store->getId(),
            UrlRewrite::REDIRECT_TYPE => 0,
        ]) as $rewrite) {
            if (!$rewrite->getMetadata()) {
                return $store->getBaseUrl() . $rewrite->getRequestPath();
            }
        }
        return null;
    }

    /**
     * A content page's identifier in another store. Pages are linked by their Dutch identifier: dev/pagekeys.php left a
     * 301 from the Dutch key to each store's own key, so read it backwards here and forwards there.
     */
    private function pagePath(string $identifier, int $storeId): ?string
    {
        $current = (int)$this->storeManager->getStore()->getId();
        $dutch = $this->redirect([UrlRewrite::STORE_ID => $current, UrlRewrite::TARGET_PATH => $identifier])?->getRequestPath() ?? $identifier;
        if ($storeId === $current) {
            return $identifier;
        }
        return $this->redirect([UrlRewrite::STORE_ID => $storeId, UrlRewrite::REQUEST_PATH => $dutch])?->getTargetPath() ?? $dutch;
    }

    private function redirect(array $where): ?UrlRewrite
    {
        return $this->urlFinder->findOneByData($where + [UrlRewrite::ENTITY_TYPE => 'custom', UrlRewrite::REDIRECT_TYPE => 301]);
    }
}
