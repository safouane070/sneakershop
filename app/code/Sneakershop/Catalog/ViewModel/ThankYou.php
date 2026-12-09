<?php
declare(strict_types=1);

namespace Sneakershop\Catalog\ViewModel;

use Magento\Catalog\Helper\Image;
use Magento\Checkout\Model\Session;
use Magento\Framework\Locale\ResolverInterface;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Sales\Model\Order;

/** The thank-you page: who ordered, what, and the day it arrives. */
class ThankYou implements ArgumentInterface
{
    private ?Order $order = null;

    public function __construct(
        private readonly Session $checkoutSession,
        private readonly Image $image,
        private readonly TimezoneInterface $timezone,
        private readonly ResolverInterface $locale
    ) {
    }

    public function order(): Order
    {
        return $this->order ??= $this->checkoutSession->getLastRealOrder();
    }

    public function firstName(): string
    {
        $order = $this->order();
        return (string)($order->getCustomerFirstname() ?: $order->getBillingAddress()?->getFirstname());
    }

    /** @return array<array{name: string, meta: string, img: string, price: string}> */
    public function lines(): array
    {
        $lines = [];
        foreach ($this->order()->getAllVisibleItems() as $item) {
            $product = $item->getProduct();
            $meta = [];
            if ($product && ($colour = (string)$product->getData('colorway')) !== '') {
                $meta[] = $colour;
            }
            foreach ($item->getProductOptions()['attributes_info'] ?? [] as $option) {
                $meta[] = $option['label'] . ' ' . $option['value'];
            }
            $lines[] = [
                'name' => (string)$item->getName(),
                'meta' => implode(' · ', $meta),
                'img' => $product ? $this->image->init($product, 'category_page_grid')->getUrl() : '',
                'price' => $this->order()->formatPriceTxt($item->getRowTotalInclTax()),
            ];
        }
        return $lines;
    }

    /** Same promise as on the product page: ordered before 22:00 is delivered the next day, never on a Sunday. */
    public function deliveryDay(): string
    {
        $placed = $this->timezone->date(new \DateTime((string)($this->order()->getCreatedAt() ?: 'now')));
        $day = (clone $placed)->setTime(0, 0)->modify((int)$placed->format('G') < 22 ? '+1 day' : '+2 days');
        if ($day->format('w') === '0') {
            $day->modify('+1 day');
        }
        $today = $this->timezone->date()->setTime(0, 0);
        $diff = (int)$today->diff($day)->format('%r%a');
        if ($diff === 0) {
            return (string)__('vandaag');
        }
        if ($diff === 1) {
            return (string)__('morgen');
        }
        $format = new \IntlDateFormatter($this->locale->getLocale(), \IntlDateFormatter::NONE, \IntlDateFormatter::NONE,
            $day->getTimezone(), null, 'EEEE d MMMM');
        return (string)$format->format($day);
    }
}
