<?php
declare(strict_types=1);

namespace Sneakershop\TestPay\Controller\Pay;

use Magento\Checkout\Model\Session;
use Magento\Framework\App\Action\HttpPostActionInterface;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Framework\DB\TransactionFactory;
use Magento\Framework\Message\ManagerInterface;
use Magento\Sales\Api\OrderRepositoryInterface;
use Magento\Sales\Model\Order;
use Magento\Sales\Model\Order\Email\Sender\OrderSender;
use Magento\Sales\Model\Order\Invoice;
use Sneakershop\TestPay\Model\TestPay;

/**
 * What the chosen outcome does, the way a provider's return URL would: paid -> invoiced, processing, thank-you page;
 * failed, cancelled or provider unreachable -> order cancelled, cart restored, a message saying what to do next.
 * Form key checked by Magento on every frontend POST.
 */
class Result implements HttpPostActionInterface
{
    private const MESSAGES = [
        'failed' => 'De betaling is mislukt. Er is niets afgeschreven: probeer het opnieuw of kies een andere betaalmethode.',
        'canceled' => 'Je hebt de betaling geannuleerd. Je winkelwagen staat nog klaar.',
        'unavailable' => 'De betaalservice is even niet bereikbaar. Probeer het over een paar minuten opnieuw.',
    ];

    public function __construct(
        private readonly RequestInterface $request,
        private readonly RedirectFactory $redirectFactory,
        private readonly Session $checkoutSession,
        private readonly OrderRepositoryInterface $orders,
        private readonly TransactionFactory $transactionFactory,
        private readonly ManagerInterface $messages,
        private readonly OrderSender $orderSender
    ) {
    }

    public function execute()
    {
        $redirect = $this->redirectFactory->create();
        $order = $this->checkoutSession->getLastRealOrder();
        $outcome = (string)$this->request->getParam('outcome');
        if (!TestPay::isWaiting($order)) {
            return $redirect->setPath('checkout/cart');
        }
        if ($outcome === 'paid') {
            $invoice = $order->prepareInvoice();
            $invoice->setRequestedCaptureCase(Invoice::CAPTURE_OFFLINE)->register();
            $order->setState(Order::STATE_PROCESSING)->setStatus(Order::STATE_PROCESSING)
                ->addCommentToStatusHistory('Testbetaling: betaald (geen echt geld).');
            $this->transactionFactory->create()->addObject($invoice)->addObject($order)->save();
            $this->orderSender->send($order); // held back at place-order (redirect URL), sent now that it is paid
            return $redirect->setPath('checkout/onepage/success');
        }
        if (!isset(self::MESSAGES[$outcome])) {
            return $redirect->setPath('sstestpay/pay');
        }
        $order->cancel()->addCommentToStatusHistory('Testbetaling: ' . $outcome . '.');
        $this->orders->save($order);
        $this->checkoutSession->restoreQuote(); // the pairs go back in the cart, like after a failed iDEAL payment
        $this->messages->addErrorMessage(__(self::MESSAGES[$outcome]));
        return $redirect->setPath('checkout/cart');
    }
}
