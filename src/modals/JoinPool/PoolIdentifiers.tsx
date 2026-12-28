// Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
// SPDX-License-Identifier: GPL-3.0-only

// The identifiers of the pool being joined: its id, which is what the transaction is signed with,
// and its stash address. Pool names are free text that anyone can set on chain, so they are not
// enough to tell two pools apart.
export const PoolIdentifiers = ({
  id,
  stash,
  idLabel,
  addressLabel,
}: {
  id: number | string;
  stash: string | null;
  idLabel: string;
  addressLabel: string;
}) => (
  <div className="pool-identifiers" style={{ margin: '0.75rem 0 1rem 0' }}>
    <h4 className="pool-id">
      {idLabel}: #{String(id)}
    </h4>
    {stash ? (
      <h4
        className="pool-stash"
        style={{ marginTop: '0.4rem', overflowWrap: 'anywhere' }}
      >
        {addressLabel}: {stash}
      </h4>
    ) : null}
  </div>
);
