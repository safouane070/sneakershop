<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Model\ResourceModel\Category\CollectionFactory;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Store\Model\StoreManagerInterface;
use Magento\UrlRewrite\Model\UrlFinderInterface;
use Magento\UrlRewrite\Service\V1\Data\UrlRewrite;

/**
 * The shop's own links (footer, search panel, homepage, empty cart) in the store's language.
 * Categories go by id (/en/men.html, /de/herren.html); content pages by their Dutch identifier, looked up in the
 * 301s that dev/pagekeys.php left from the Dutch key to this store's key (/en/verzending -> /en/delivery).
 */
class ShopLinks implements ArgumentInterface
{
    public const HEREN = 3, DAMES = 4, RUNNING = 5, LIFESTYLE = 6, SALE = 7, KIDS = 8;

    /** @var array<int, string>|null */
    private ?array $urls = null;

    /** @var array<string, string>|null Dutch identifier => this store's identifier */
    private ?array $pages = null;

    public function __construct(
        private readonly CollectionFactory $collectionFactory,
        private readonly StoreManagerInterface $storeManager,
        private readonly UrlFinderInterface $urlFinder
    ) {
    }

    public function url(int $id): string
    {
        if ($this->urls === null) {
            $this->urls = [];
            $collection = $this->collectionFactory->create()
                ->setStoreId((int)$this->storeManager->getStore()->getId())
                ->addAttributeToSelect('url_key')
                ->addIdFilter([self::HEREN, self::DAMES, self::RUNNING, self::LIFESTYLE, self::SALE, self::KIDS])
                ->addUrlRewriteToResult();
            foreach ($collection as $category) {
                $this->urls[(int)$category->getId()] = (string)$category->getUrl();
            }
        }
        return $this->urls[$id] ?? $this->storeManager->getStore()->getBaseUrl();
    }

    /** URL of a content page or route, given its Dutch path ('verzending', 'customer/account') */
    public function page(string $path): string
    {
        $store = $this->storeManager->getStore();
        if ($this->pages === null) {
            $this->pages = [];
            foreach ($this->urlFinder->findAllByData([
                UrlRewrite::ENTITY_TYPE => 'custom',
                UrlRewrite::STORE_ID => (int)$store->getId(),
                UrlRewrite::REDIRECT_TYPE => 301,
            ]) as $rewrite) {
                $this->pages[$rewrite->getRequestPath()] = $rewrite->getTargetPath();
            }
        }
        return $store->getUrl('', ['_direct' => $this->pages[$path] ?? $path]);
    }
}
