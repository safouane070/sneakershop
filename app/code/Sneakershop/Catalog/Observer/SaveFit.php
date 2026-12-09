<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\Observer;

use Magento\Framework\App\RequestInterface;
use Magento\Framework\App\ResourceConnection;
use Magento\Framework\Event\Observer;
use Magento\Framework\Event\ObserverInterface;

/** Stores the review form's fit answer next to the review it came with. */
class SaveFit implements ObserverInterface
{
    public function __construct(
        private readonly RequestInterface $request,
        private readonly ResourceConnection $resource
    ) {
    }

    public function execute(Observer $observer): void
    {
        $fit = (int)$this->request->getParam('fit');
        $reviewId = (int)$observer->getEvent()->getData('data_object')->getId();
        if ($reviewId && in_array($fit, [1, 2, 3], true)) { // anything else from the form is ignored
            $this->resource->getConnection()->insertOnDuplicate(
                $this->resource->getTableName('sneakershop_review_fit'),
                ['review_id' => $reviewId, 'fit' => $fit],
                ['fit']
            );
        }
    }
}
