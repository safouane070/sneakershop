<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Model\Product;
use Magento\Framework\App\ResourceConnection;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Review\Model\Review;
use Magento\Review\Model\ReviewSummary;
use Magento\Store\Model\StoreManagerInterface;

/** What approved reviews say about a pair: stars, count and how it fits. Null when nobody has reviewed it. */
class Reviews implements ArgumentInterface
{
    public const FIT = [1 => 'Valt klein', 2 => 'Valt normaal', 3 => 'Valt groot'];

    public function __construct(
        private readonly ReviewSummary $reviewSummary,
        private readonly ResourceConnection $resource,
        private readonly StoreManagerInterface $storeManager
    ) {
    }

    /** @return array{count:int,stars:float,fit:?int,fitVotes:int,fitCount:int}|null fitVotes of fitCount answers chose fit */
    public function summary(Product $product): ?array
    {
        $storeId = (int)$this->storeManager->getStore()->getId();
        if (!$product->hasData('reviews_count')) { // category lists already carry it (Magento_Review's list observer)
            $this->reviewSummary->appendSummaryDataToObject($product, $storeId);
        }
        $count = (int)$product->getData('reviews_count');
        if (!$count) {
            return null;
        }
        $db = $this->resource->getConnection();
        $votes = $db->fetchPairs($db->select()
            ->from(['f' => $this->resource->getTableName('sneakershop_review_fit')], ['fit', 'n' => 'COUNT(*)'])
            ->join(['r' => $this->resource->getTableName('review')], 'r.review_id = f.review_id', [])
            ->join(['s' => $this->resource->getTableName('review_store')], 's.review_id = r.review_id', [])
            ->where('r.entity_pk_value = ?', (int)$product->getId())
            ->where('r.status_id = ?', Review::STATUS_APPROVED)
            ->where('s.store_id = ?', $storeId)
            ->group('f.fit'));
        arsort($votes); // the most given answer first; a tie keeps the lower fit
        return [
            'count' => $count,
            'stars' => round((float)$product->getData('rating_summary') / 20, 1),
            'fit' => $votes ? (int)array_key_first($votes) : null,
            'fitVotes' => $votes ? (int)reset($votes) : 0,
            'fitCount' => (int)array_sum($votes),
        ];
    }

    /** 4.5 as the store writes it (4,5 in Dutch), always in Latin digits like every other number in the shop */
    public function number(float $value): string
    {
        $locale = (string)$this->storeManager->getStore()->getConfig('general/locale/code');
        $format = new \NumberFormatter($locale . '@numbers=latn', \NumberFormatter::DECIMAL);
        $format->setAttribute(\NumberFormatter::FRACTION_DIGITS, 1);
        return (string)$format->format($value);
    }
}
