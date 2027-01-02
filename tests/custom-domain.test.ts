// @vitest-environment node
// `wrangler deploy` detaches a custom domain that is not in wrangler.jsonc, so losing this line takes the site down.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import ts from 'typescript';

const HOST = 'aimystock.moneyrate.lol';

test('the public host is a custom domain of the Worker', () => {
  const config = ts.parseConfigFileTextToJson('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf8')).config;
  expect(config.routes).toContainEqual({ pattern: HOST, custom_domain: true });
});

test('the deploy checks the public host, not only workers.dev', () => {
  expect(readFileSync('.github/workflows/aimystocks-deploy.yml', 'utf8')).toContain(`https://${HOST}`);
});
