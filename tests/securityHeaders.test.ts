/* Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
 * SPDX-License-Identifier: GPL-3.0-only */

import { NetworkList } from 'config/networks';
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const configPath = 'nginx/security-headers.conf';
const config = existsSync(configPath) ? readFileSync(configPath, 'utf8') : '';

const header = (name: string) =>
  config.match(new RegExp(`^add_header ${name} "([^"]*)" always;$`, 'm'))?.[1];

const directive = (name: string) =>
  header('Content-Security-Policy')
    ?.split(';')
    .map((entry) => entry.trim().split(/\s+/))
    .find(([key]) => key === name)
    ?.slice(1);

test('the image serves the security headers file', () => {
  expect(readFileSync('Dockerfile', 'utf8')).toMatch(
    /^COPY .*nginx\/security-headers\.conf \/etc\/nginx\/conf\.d\//m
  );
});

test('no page can show the dashboard inside a frame', () => {
  expect(header('X-Frame-Options')).toBe('DENY');
  expect(directive('frame-ancestors')).toEqual(["'none'"]);
});

test('the policy is enforced and does not allow inline scripts', () => {
  expect(config).not.toContain('Content-Security-Policy-Report-Only');
  expect(directive('default-src')).toEqual(["'self'"]);
  expect(directive('script-src')).toEqual([
    "'self'",
    "'wasm-unsafe-eval'",
    'https://static.cloudflareinsights.com',
  ]);
});

test('the policy allows the endpoints of every network', () => {
  // creditcoinLocal only exists with the vite dev server, which nginx does not serve.
  const endpoints = Object.values(NetworkList)
    .filter(({ name }) => name !== 'creditcoinLocal')
    .flatMap(({ endpoints: { rpcEndpoints }, subscanEndpoint }) => [
      ...Object.values(rpcEndpoints),
      subscanEndpoint,
    ])
    .map((url) => {
      const { protocol, host } = new URL(url);
      return `${protocol}//${host}`;
    });

  expect(endpoints.length).toBeGreaterThan(0);
  expect(directive('connect-src')).toEqual(expect.arrayContaining(endpoints));
});
