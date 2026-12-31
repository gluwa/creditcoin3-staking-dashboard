// Copyright 2023 @paritytech/polkadot-staking-dashboard authors & contributors
// SPDX-License-Identifier: GPL-3.0-only

import styled from 'styled-components';

export const Wrapper = styled.div`
  width: 100%;
  display: flex;
  flex-flow: column wrap;
  padding-bottom: 0.5rem;
  margin-top: 1rem;

  .account {
    width: 100%;
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    padding: 0;

    button {
      color: var(--text-color-primary);
    }

    .icon {
      flex-shrink: 0;
      position: relative;
      top: 0.1rem;
      margin-right: 0.5rem;
    }
    h4 {
      padding: 0;

      > .addr {
        opacity: 0.75;
      }

      /* The role columns are narrow, so the address goes under the name. */
      &.with-address {
        display: flex;
        flex-flow: column nowrap;
        flex: 0 1 auto;
        min-width: 0;

        > .name {
          overflow-wrap: anywhere;
        }

        > .address {
          font-size: 0.88rem;
          opacity: 0.75;
        }
      }
    }

    > :last-child {
      display: flex;
      flex-flow: row-reverse wrap;
      flex-shrink: 0;
      margin-left: 0.5rem;

      > .copy {
        color: var(--text-color-secondary);
        cursor: pointer;
        transition: opacity var(--transition-duration);
        margin-left: 0.5rem;
        &:hover {
          opacity: 0.8;
        }
      }
    }
  }
`;
