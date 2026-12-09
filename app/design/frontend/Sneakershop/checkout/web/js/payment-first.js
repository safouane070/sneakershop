// The payment step opened with nothing chosen, so there was no "Plaats bestelling" button until you clicked a method.
// Magento only preselects when there is exactly one; here the first method in the list is chosen too.
define([
    'Magento_Checkout/js/model/quote',
    'Magento_Checkout/js/action/select-payment-method'
], function (quote, selectPaymentMethod) {
    'use strict';

    return function (service) {
        var original = service.setPaymentMethods;

        service.setPaymentMethods = function (methods) {
            var result = original.apply(this, arguments);

            if (!quote.paymentMethod() && methods && methods.length) {
                selectPaymentMethod({ method: methods[0].method });
            }

            return result;
        };

        return service;
    };
});
