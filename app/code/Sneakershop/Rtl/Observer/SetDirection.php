<?php
declare(strict_types=1);

namespace Sneakershop\Rtl\Observer;

use Magento\Framework\Event\Observer;
use Magento\Framework\Event\ObserverInterface;
use Magento\Framework\Locale\ResolverInterface;
use Magento\Framework\View\Page\Config;

/**
 * Right-to-left locales (Arabic here) get dir="rtl" on <html>, so the layout and Tailwind's rtl: variants flip.
 */
class SetDirection implements ObserverInterface
{
    private const RTL = ['ar', 'he', 'fa', 'ur'];

    public function __construct(private Config $pageConfig, private ResolverInterface $locale)
    {
    }

    public function execute(Observer $observer): void
    {
        $lang = strtok($this->locale->getLocale(), '_');
        $this->pageConfig->setElementAttribute(Config::ELEMENT_TYPE_HTML, 'dir', in_array($lang, self::RTL, true) ? 'rtl' : 'ltr');
    }
}
