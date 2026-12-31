/* Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
 * SPDX-License-Identifier: GPL-3.0-only */

import { ellipsisFn } from '@polkadot-cloud/utils';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { useValidatorFilters } from 'library/Hooks/useValidatorFilters';
import { ValidatorHeader } from 'library/Modal/ValidatorHeader';
import { getIdentityDisplay } from 'library/ValidatorList/ValidatorItem/Utils';
import { PoolAccount } from 'pages/Pools/PoolAccount';

const { registration, parent, validators, account } = vi.hoisted(() => {
  const withName = (Raw: string) => ({
    judgements: [],
    deposit: '1,000',
    info: { display: { Raw } },
  });
  const own = withName('EETF');
  const superIdentity = withName('DIGITALGHOST');
  return {
    registration: own,
    parent: superIdentity,
    account: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
    validators: {
      validatorsFetched: 'synced',
      validatorIdentities: { plain: own, tuple: [own, null] } as any,
      validatorSupers: {
        sub: { superOf: ['parent', { Raw: 'CTC03' }], identity: superIdentity },
        unnamed: { superOf: ['empty', { Raw: 'hidden' }], identity: null },
      } as any,
    },
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('contexts/Staking', () => ({ useStaking: () => ({}) }));
vi.mock('contexts/Validators/ValidatorEntries', () => ({
  useValidators: () => validators,
}));

// `remToUnit` reads the font size of the page, which does not exist here.
vi.mock('@polkadot-cloud/utils', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  remToUnit: () => 0,
}));
vi.mock('@polkadot-cloud/react', () => ({ Polkicon: () => null }));
vi.mock('contexts/Notifications', () => ({ useNotifications: () => ({}) }));
vi.mock('contexts/Identities', () => ({
  useIdentities: () => ({
    meta: { roles: { identities: [registration], supers: [null] } },
  }),
}));

const render = (identity: any, superIdentity?: any) =>
  renderToStaticMarkup(<>{getIdentityDisplay(identity, superIdentity)}</>);

test.each([
  ['registration', registration],
  ['registration and username tuple', [registration, null]],
])('the name is read from a %s', (_, identity) => {
  expect(render(identity)).toBe('EETF');
});

test.each([
  ['registration', parent],
  ['registration and username tuple', [parent, null]],
])('the parent name is read from a %s', (_, identity) => {
  const html = render(null, { superOf: ['x', { Raw: 'CTC03' }], identity });

  expect(html).toBe('DIGITALGHOST<span>/ CTC03</span>');
});

test('there is no name without an identity', () => {
  expect(getIdentityDisplay(undefined, undefined)).toBeNull();
});

test('validators are found once by address, own name or parent name', () => {
  const list = ['plain', 'tuple', 'sub', 'none', 'eetf-address'].map(
    (address) => ({ address })
  );
  const { applySearch } = useValidatorFilters();
  const search = (term: string) =>
    applySearch(list, term).map(({ address }: any) => address);

  expect(search('eetf')).toEqual(['plain', 'tuple', 'eetf-address']);
  expect(search('digitalghost')).toEqual(['sub']);
  expect(search('ctc03')).toEqual(['sub']);
  // matches both the address and the name of the same validator
  expect(search('e').filter((a: string) => a === 'tuple')).toHaveLength(1);
});

test('a sub-account name that is not displayed is not searched', () => {
  const { applySearch } = useValidatorFilters();

  expect(render(null, validators.validatorSupers.unnamed)).toBe('');
  expect(applySearch([{ address: 'unnamed' }], 'hidden')).toEqual([]);
});

test.each([
  ['no validator is a sub-account', 'synced', true, ['plain']],
  ['no validator has a name', 'synced', false, []],
  ['names are still loading', 'syncing', false, ['plain', 'none']],
])('missing identity filter when %s', (_, fetched, named, expected) => {
  const original = { ...validators };
  Object.assign(validators, {
    validatorsFetched: fetched,
    validatorIdentities: named ? { plain: registration } : {},
    validatorSupers: {},
  });
  const { applyFilter } = useValidatorFilters();
  const list = [{ address: 'plain' }, { address: 'none' }];
  const result = applyFilter(null, ['missing_identity'], list);
  Object.assign(validators, original);

  expect(result.map((v: any) => v.address)).toEqual(expected);
});

test('pool roles show the address next to the name', () => {
  const html = renderToStaticMarkup(
    <PoolAccount address={account} batchKey="roles" batchIndex={0} />
  );

  expect(html).toContain('EETF');
  expect(html).toContain(ellipsisFn(account, 6));
});

test('validator modals show the address next to the name', () => {
  const html = renderToStaticMarkup(
    <ValidatorHeader address={account} identity="EETF" />
  );

  expect(html).toContain('EETF');
  expect(html).toContain(ellipsisFn(account, 6));
});

test('validator modals show only the address when there is no name', () => {
  const html = renderToStaticMarkup(
    <ValidatorHeader address={account} identity={null} />
  );

  expect(html).toContain(ellipsisFn(account));
});
