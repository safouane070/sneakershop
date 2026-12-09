<?php
declare(strict_types=1);

namespace Sneakershop\TestPay\Model;

use Magento\Framework\App\ObjectManager;
use Magento\Framework\App\State;
use Magento\Payment\Model\Method\AbstractMethod;
use Magento\Quote\Api\Data\CartInterface;
use Magento\Sales\Model\Order;

/**
 * Places the order as "waiting for payment"; the test page (Controller\Pay) then decides what the payment did.
 */
class TestPay extends AbstractMethod
{
    public const CODE = 'sstestpay';

    protected $_code = self::CODE;
    protected $_isInitializeNeeded = true;
    protected $_canUseCheckout = true;
    protected $_isOffline = true;

    public function initialize($paymentAction, $stateObject)
    {
        $stateObject->setState(Order::STATE_PENDING_PAYMENT)->setStatus(Order::STATE_PENDING_PAYMENT)->setIsNotified(false);
        return $this;
    }

    /**
     * Non-empty, so Magento holds the order email at place-order (Quote SubmitObserver); Controller\Pay\Result sends it once paid.
     * AbstractMethod reads this field from this method, not from config.xml.
     */
    public function getOrderPlaceRedirectUrl(): string
    {
        return 'sstestpay/pay';
    }

    /** An order of this method still waiting for its (test) payment: the only one the test page may touch. */
    public static function isWaiting(Order $order): bool
    {
        return $order->getId() && $order->getState() === Order::STATE_PENDING_PAYMENT
            && $order->getPayment() && $order->getPayment()->getMethod() === self::CODE;
    }

    public function isAvailable(?CartInterface $quote = null)
    {
        // never in production: this method takes no money. (AbstractMethod's 10-argument constructor is not worth repeating for one dependency)
        return ObjectManager::getInstance()->get(State::class)->getMode() === State::MODE_DEVELOPER && parent::isAvailable($quote);
    }
}
