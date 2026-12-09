/**
 * Dutch postcode -> street name and town, so the customer only types the house number.
 * Source: PDOK Locatieserver, the government's free address service (no key). Fills empty fields only.
 */
define(['jquery'], function ($) {
    'use strict';

    var POSTCODE = /^\s*(\d{4})\s?([a-z]{2})\s*$/i;

    function fill($field, value) {
        if ($field.length && value && !$.trim($field.val())) {
            $field.val(value).trigger('change'); // change: Knockout's value binding listens to it
        }
    }

    $(document).on('input change', 'input[name="postcode"]', function () {
        var $input = $(this),
            $form = $input.closest('form'),
            match = POSTCODE.exec(this.value),
            country = $form.find('[name="country_id"]').val(),
            postcode;

        if (!match || (country && country !== 'NL')) {
            return;
        }
        postcode = (match[1] + match[2]).toUpperCase();
        if ($input.data('ssLooked') === postcode) {
            return;
        }
        $input.data('ssLooked', postcode);
        $.ajax({
            url: 'https://api.pdok.nl/bzk/locatieserver/search/v3_1/free',
            data: { q: postcode, fq: 'type:postcode', fl: 'straatnaam,woonplaatsnaam', rows: 1 },
            dataType: 'json',
            global: false, // no checkout spinner for a helper
            cache: true, // Magento turns jQuery's cache off; PDOK refuses the extra _= parameter
            timeout: 4000
        }).done(function (res) {
            var doc = res && res.response && res.response.docs && res.response.docs[0];

            if (doc) {
                fill($form.find('[name="street[0]"]'), doc.straatnaam + ' ');
                fill($form.find('[name="city"]'), doc.woonplaatsnaam);
            }
        }); // on failure the customer simply types the address, as before
    });
});
