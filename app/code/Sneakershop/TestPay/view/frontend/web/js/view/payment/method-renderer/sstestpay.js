define([
    'Magento_Checkout/js/view/payment/default',
    'mage/url'
], function (Component, url) {
    'use strict';

    // Like a provider's redirect: the order is placed, then the shopper goes to the (test) payment page.
    return Component.extend({
        defaults: {
            template: 'Sneakershop_TestPay/payment/sstestpay'
        },
        redirectAfterPlaceOrder: false,

        afterPlaceOrder: function () {
            window.location.replace(url.build('sstestpay/pay'));
        }
    });
});
