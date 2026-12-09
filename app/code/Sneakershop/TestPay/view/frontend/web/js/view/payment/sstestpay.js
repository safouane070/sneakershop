define([
    'uiComponent',
    'Magento_Checkout/js/model/payment/renderer-list'
], function (Component, rendererList) {
    'use strict';

    rendererList.push({
        type: 'sstestpay',
        component: 'Sneakershop_TestPay/js/view/payment/method-renderer/sstestpay'
    });

    return Component.extend({});
});
