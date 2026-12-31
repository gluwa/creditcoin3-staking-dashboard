/* Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
 * SPDX-License-Identifier: GPL-3.0-only */

import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { useValidatorFilters } from 'library/Hooks/useValidatorFilters';
import { getIdentityDisplay } from 'library/ValidatorList/ValidatorItem/Utils';

const { registration, parent } = vi.hoisted(() => {
  const withName = (Raw: string) => ({
    judgements: [],
    deposit: '1,000',
    info: { display: { Raw } },
  });
  return { registration: withName('EETF'), parent: withName('DIGITALGHOST') };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('contexts/Staking', () => ({ useStaking: () => ({}) }));
vi.mock('contexts/Validators/ValidatorEntries', () => ({
  useValidators: () => ({
    validatorIdentities: { plain: registration, tuple: [registration, null] },
    validatorSupers: {
      sub: { superOf: ['parent', { Raw: 'CTC03' }], identity: parent },
    },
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
  // matches both the address and the name of the same validator
  expect(search('e').filter((a: string) => a === 'tuple')).toHaveLength(1);
});
