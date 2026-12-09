<?php
declare(strict_types=1);

namespace Sneakershop\Rtl\Plugin;

use Magento\Directory\Model\Currency;

/**
 * Prices in Western digits in every locale. ICU writes Arabic-Indic digits (١٢٩٫٠٠) for ar_SA, while every other number
 * in the Arabic store (sizes, 22:00, 30 days) is Western: one numeral system per page.
 */
class LatinDigits
{
    public const MAP = ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
        '٫' => '.', '٬' => ',', "\u{061C}" => ''];

    public function afterFormatTxt(Currency $subject, $result)
    {
        return is_string($result) ? strtr($result, self::MAP) : $result;
    }
}
