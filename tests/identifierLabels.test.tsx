/* Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
 * SPDX-License-Identifier: GPL-3.0-only */

import { ellipsisFn } from '@polkadot-cloud/utils';
import BigNumber from 'bignumber.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { Identity } from 'library/ListItem/Labels/Identity';
import { PoolIdentity } from 'library/ListItem/Labels/PoolIdentity';
import { JoinPool } from 'modals/JoinPool';

// The labels and the modal are rendered as they are; only the contexts that need a chain
// connection and the unrelated form parts are replaced.
const { address, pool } = vi.hoisted(() => {
  const stash = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
  return {
    address: stash,
    pool: { id: 7, addresses: { stash, reward: stash } },
  };
});

vi.mock('@polkadot-cloud/react', () => ({
  Polkicon: () => null,
  ModalPadding: ({ children }: any) => <div>{children}</div>,
}));
vi.mock('@polkadot-cloud/react/hooks', () => ({
  useOverlay: () => ({
    modal: {
      setModalStatus: () => {},
      setModalResize: () => {},
      config: { options: { id: 7, setActiveTab: () => {} } },
    },
  }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('contexts/Validators/ValidatorEntries', () => ({
  useValidators: () => ({
    validatorIdentities: {
      [address]: [{ info: { display: { Raw: 'Gluwa Validator' } } }],
    },
    validatorSupers: {},
    validatorsFetched: true,
  }),
}));
vi.mock('contexts/Pools/BondedPools', () => ({
  useBondedPools: () => ({
    poolsMetaData: { 7: 'Gluwa Pool' },
    getBondedPool: (id: number) => (Number(id) === 7 ? pool : null),
  }),
}));
vi.mock('contexts/Api', () => ({ useApi: () => ({ api: null }) }));
vi.mock('contexts/Network', () => ({
  useNetwork: () => ({ networkData: { units: 18 } }),
}));
vi.mock('contexts/ActiveAccounts', () => ({
  useActiveAccounts: () => ({ activeAccount: address }),
}));
vi.mock('contexts/Setup', () => ({
  useSetup: () => ({ setActiveAccountSetup: () => {} }),
}));
vi.mock('contexts/Setup/defaults', () => ({ defaultPoolProgress: {} }));
vi.mock('contexts/TxMeta', () => ({
  useTxMeta: () => ({ txFees: new BigNumber(0), notEnoughFunds: false }),
}));
vi.mock('contexts/TransferOptions', () => ({
  useTransferOptions: () => ({
    getTransferOptions: () => ({
      pool: { totalPossibleBond: new BigNumber(0) },
      transferrableBalance: new BigNumber(0),
    }),
  }),
}));
vi.mock('contexts/Pools/PoolMembers', () => ({ usePoolMembers: () => ({}) }));
vi.mock('library/Hooks/useBatchCall', () => ({ useBatchCall: () => ({}) }));
vi.mock('library/Hooks/useBondGreatestFee', () => ({
  useBondGreatestFee: () => new BigNumber(0),
}));
vi.mock('library/Hooks/useSignerWarnings', () => ({
  useSignerWarnings: () => ({ getSignerWarnings: () => [] }),
}));
vi.mock('library/Hooks/useSubmitExtrinsic', () => ({
  useSubmitExtrinsic: () => ({ proxySupported: false }),
}));
vi.mock('library/Form/Bond/BondFeedback', () => ({ BondFeedback: () => null }));
vi.mock('library/Form/ClaimPermissionInput', () => ({
  ClaimPermissionInput: () => null,
}));
vi.mock('library/Modal/Close', () => ({ Close: () => null }));
vi.mock('library/SubmitTx', () => ({ SubmitTx: () => null }));

test('the validator label shows the address next to the identity name', () => {
  const html = renderToStaticMarkup(<Identity address={address} />);

  expect(html).toContain('Gluwa Validator');
  expect(html).toContain(ellipsisFn(address, 6));
});

test('the pool label shows the stash address next to the pool name', () => {
  const html = renderToStaticMarkup(<PoolIdentity pool={pool as any} />);

  expect(html).toContain('Gluwa Pool');
  expect(html).toContain(ellipsisFn(address, 6));
});

test('the join pool modal shows the pool id and stash of the pool being joined', () => {
  const html = renderToStaticMarkup(<JoinPool />);

  expect(html).toContain('#7');
  expect(html).toContain(address);
});
