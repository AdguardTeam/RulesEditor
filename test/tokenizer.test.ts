import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeEach, expect, test } from 'vitest';

import { RegistryManager } from '../src/lib/registry';
import { getTokenizer } from '../src/tokenizers/tokenizer';

const wasm = readFileSync(
    resolve(__dirname, '../node_modules/vscode-oniguruma/release/onig.wasm'),
).buffer;

beforeEach(() => RegistryManager.resetForTests());

test('returns contiguous RuleTokens covering the rule', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '! this is a comment';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens.every((t) => 'token' in t && 'str' in t)).toBe(true);
});

test('comment rule is tokenized as a comment', async () => {
    const tokenize = await getTokenizer(wasm);
    const tokens = tokenize('! hello');
    expect(tokens.some((t) => t.token === 'comment')).toBe(true);
});

test('double-quoted modifier value with a comma is one string token', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.org^$document,reason="Tracker, ads"';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '"Tracker, ads"');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe('string');
});

test('double-quoted modifier value that is only a comma is one string token', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '$foo=",",bar';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '","');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe('string');
});

test('double-quoted modifier value with an escaped quote is one string token', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '$foo="a\\"b,c",bar';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '"a\\"b,c"');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe('string');
});
