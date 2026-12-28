// Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
// SPDX-License-Identifier: GPL-3.0-only

import { ellipsisFn } from '@polkadot-cloud/utils';
import type { ReactNode } from 'react';

// Whether a display string is only the shortened form of `address`, in which case there is no
// separate name to show next to it.
export const isAddressDisplay = (display: string, address: string) =>
  display === address ||
  display === ellipsisFn(address) ||
  display === ellipsisFn(address, 6);

// Identity names and pool metadata are free text that anyone can set on chain, so a name is never
// shown on its own: the shortened account address always follows it. The name is the part that
// gets truncated when the row is too narrow, see `h4.with-address` in `ListItem/Wrappers`.
export const NamedAddress = ({
  name,
  address,
}: {
  name: ReactNode;
  address: string;
}) => (
  <h4 className="with-address">
    <span className="name">{name}</span>
    <span className="address">{ellipsisFn(address, 6)}</span>
  </h4>
);
