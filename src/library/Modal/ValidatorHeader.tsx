// Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
// SPDX-License-Identifier: GPL-3.0-only

import { Polkicon } from '@polkadot-cloud/react';
import { ellipsisFn } from '@polkadot-cloud/utils';
import type { ReactNode } from 'react';

// Header of the validator modals. As in `NamedAddress`, an on-chain name is never shown on its own:
// the shortened account address always follows it.
export const ValidatorHeader = ({
  address,
  identity,
}: {
  address: string;
  identity: ReactNode | null;
}) => (
  <div className="header">
    <Polkicon address={address} size={33} />
    <h2 style={{ marginLeft: '0.6rem', minWidth: 0 }}>
      {identity === null ? (
        ellipsisFn(address)
      ) : (
        <>
          {identity}{' '}
          <span style={{ fontSize: '0.85em', opacity: 0.6 }}>
            {ellipsisFn(address, 6)}
          </span>
        </>
      )}
    </h2>
  </div>
);
