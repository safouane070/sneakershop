<?php
declare(strict_types=1);

namespace Sneakershop\TestPay\Controller\Pay;

use Magento\Checkout\Model\Session;
use Magento\Framework\App\Action\HttpGetActionInterface;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Framework\View\Result\PageFactory;
use Sneakershop\TestPay\Model\TestPay;

/** The test payment page for the order just placed; anything else goes back to the cart. */
class Index implements HttpGetActionInterface
{
    public function __construct(
        private readonly PageFactory $pageFactory,
        private readonly RedirectFactory $redirectFactory,
        private readonly Session $checkoutSession
    ) {
    }

    public function execute()
    {
        if (!TestPay::isWaiting($this->checkoutSession->getLastRealOrder())) {
            return $this->redirectFactory->create()->setPath('checkout/cart');
        }
        $page = $this->pageFactory->create();
        $page->getConfig()->getTitle()->set(__('Testbetaling'));
        $page->getConfig()->setRobots('NOINDEX,NOFOLLOW');
        return $page;
    }
}
