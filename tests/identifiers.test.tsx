/* Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
 * SPDX-License-Identifier: GPL-3.0-only */

import { ellipsisFn } from '@polkadot-cloud/utils';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import {
  NamedAddress,
  isAddressDisplay,
} from 'library/ListItem/Labels/NamedAddress';
import { PoolIdentifiers } from 'modals/JoinPool/PoolIdentifiers';

const address = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const otherAddress = '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty';
const shortAddress = ellipsisFn(address, 6);

test('an identity name is always followed by the account address', () => {
  const html = renderToStaticMarkup(
    <NamedAddress name="Gluwa Validator" address={address} />
  );

  expect(html).toContain('Gluwa Validator');
  expect(html).toContain(shortAddress);
  // the address is its own element, after the name, so the name is what gets truncated.
  expect(html.indexOf('class="name"')).toBeLessThan(
    html.indexOf('class="address"')
  );
});

test('a name that imitates another account still shows the real address', () => {
  const html = renderToStaticMarkup(
    <NamedAddress name={ellipsisFn(otherAddress, 6)} address={address} />
  );

  expect(html).toContain(shortAddress);
});

test('a display that is only the shortened address is not treated as a name', () => {
  expect(isAddressDisplay(ellipsisFn(address), address)).toBe(true);
  expect(isAddressDisplay(ellipsisFn(address, 6), address)).toBe(true);
  expect(isAddressDisplay(address, address)).toBe(true);
});

test('pool metadata is treated as a name, also when it imitates another address', () => {
  expect(isAddressDisplay('Gluwa Pool', address)).toBe(false);
  expect(isAddressDisplay(ellipsisFn(otherAddress, 6), address)).toBe(false);
});

test('the join pool modal shows the pool id and the full stash address', () => {
  const html = renderToStaticMarkup(
    <PoolIdentifiers
      id={7}
      stash={address}
      idLabel="Pool ID"
      addressLabel="Address"
    />
  );

  expect(html).toContain('Pool ID: #7');
  expect(html).toContain(address);
});

test('the join pool modal still shows the pool id while the pool list is syncing', () => {
  const html = renderToStaticMarkup(
    <PoolIdentifiers
      id={7}
      stash={null}
      idLabel="Pool ID"
      addressLabel="Address"
    />
  );

  expect(html).toContain('Pool ID: #7');
  expect(html).not.toContain('Address');
});
