#!/bin/bash
# Run before every test round (local only). Paid test orders reserve stock of the test pair, Samba OG Beige
# (SN-003-40..46), until the tests can no longer buy it. This:
#  1) processes the salability queue once, which cron does in production (cron is not running in this DDEV);
#  2) tops each test size back up to at least 50 salable (stock minus reservations); size 39 stays sold out on purpose;
#  3) puts the shop's "salable" flag back for those sizes and clears the page cache.
cd ~/sneakershop
ddev exec pkill -f "queue:consumers:start" >/dev/null 2>&1 || true
ddev exec timeout 60 bin/magento queue:consumers:start inventory.reservations.updateSalabilityStatus --single-thread --max-messages=500 >/dev/null 2>&1 || true
ddev mysql -e "
update inventory_source_item si
  left join (select sku, sum(quantity) as reserved from inventory_reservation group by sku) r on r.sku = si.sku
  set si.quantity = greatest(si.quantity, 50 - coalesce(r.reserved, 0)), si.status = 1
  where si.sku like 'SN-003-%' and si.sku <> 'SN-003-39';
update cataloginventory_stock_item s join catalog_product_entity e on e.entity_id = s.product_id
  join inventory_source_item si on si.sku = e.sku
  set s.qty = si.quantity, s.is_in_stock = 1 where e.sku like 'SN-003-%' and e.sku <> 'SN-003-39';
update cataloginventory_stock_status ss join catalog_product_entity e on e.entity_id = ss.product_id
  join inventory_source_item si on si.sku = e.sku
  set ss.qty = si.quantity, ss.stock_status = 1 where e.sku like 'SN-003-%' and e.sku <> 'SN-003-39';
update cataloginventory_stock_status ss join catalog_product_entity e on e.entity_id = ss.product_id set ss.stock_status = 1 where e.sku = 'SN-003';"
ddev exec bin/magento cache:flush full_page block_html >/dev/null
ddev mysql -N -e "select concat(i.sku, ' salable ', round(i.quantity + coalesce((select sum(quantity) from inventory_reservation r where r.sku = i.sku), 0))) from inventory_stock_1 i where i.sku like 'SN-003-%' order by i.sku"
# after a rebuild the checkout CSS is compiled on its first request and that request gets text/plain: make it now
curl -sk -o /dev/null https://sneakershop.ddev.site:8443/nl/
v=$(cat pub/static/deployed_version.txt 2>/dev/null)
for f in styles-m styles-l; do curl -sk -o /dev/null -m 120 "https://sneakershop.ddev.site:8443/static/version$v/frontend/Sneakershop/checkout/nl_NL/css/$f.css"; done
