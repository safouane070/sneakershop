<?php
declare(strict_types=1);

namespace Sneakershop\TestPay\ViewModel;

use Magento\Checkout\Model\Session;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Sales\Model\Order;

class Pay implements ArgumentInterface
{
    public function __construct(private readonly Session $checkoutSession)
    {
    }

    public function order(): Order
    {
        return $this->checkoutSession->getLastRealOrder();
    }
}
