// The order summary shows its pairs (photo, size, price) from the first step, not folded away until payment.
var config = {
    deps: ['js/postcode-nl'], // NL postcode fills street and town
    config: {
        mixins: {
            'Magento_Checkout/js/view/summary/cart-items': { 'js/cart-items-open': true },
            'Magento_Checkout/js/model/payment-service': { 'js/payment-first': true }
        }
    }
};
