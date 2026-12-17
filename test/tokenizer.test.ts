import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeEach, expect, test } from 'vitest';

import { RegistryManager } from '../src/lib/registry';
import { Token } from '../src/lib/utils';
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
    expect(value[0]?.token).toBe(Token.String);
});

test('double-quoted modifier value with a comma before another modifier is one string token', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '$foo="a,b",bar';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '"a,b"');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe(Token.String);
});

test('double-quoted modifier value with an escaped quote is one string token', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '$foo="a\\"b,c",bar';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '"a\\"b,c"');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe(Token.String);
});

test('trailing whitespace ends a double-quoted modifier value', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.com^$document,reason="Tracker, ads" ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === '"Tracker, ads"');
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe(Token.String);
    expect(tokens.at(-1)).toEqual({ str: ' ', token: null });
});

test('trailing whitespace ends a single-quoted modifier value', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = "$document,reason='Tracker, ads' ";
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    const value = tokens.filter((t) => t.str === "'Tracker, ads'");
    expect(value).toHaveLength(1);
    expect(value[0]?.token).toBe(Token.String);
    expect(tokens.at(-1)).toEqual({ str: ' ', token: null });
});

test('trailing whitespace after a modifier name is base text', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '$script ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens).toEqual([
        { str: '$script', token: Token.Keyword },
        { str: ' ', token: null },
    ]);
});

test('trailing whitespace ends a header regex modifier', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.org^$header=X:/a/ ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens).toEqual([
        { str: '||', token: Token.Keyword },
        { str: 'example.org', token: null },
        { str: '^$header', token: Token.Keyword },
        { str: '=', token: Token.Operator },
        { str: 'X', token: Token.TagName },
        { str: ':/', token: null },
        { str: 'a', token: Token.Regexp },
        { str: '/ ', token: null },
    ]);
});

test('trailing whitespace ends a header literal modifier', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.org^$header=X ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens).toEqual([
        { str: '||', token: Token.Keyword },
        { str: 'example.org', token: null },
        { str: '^$header', token: Token.Keyword },
        { str: '=', token: Token.Operator },
        { str: 'X', token: Token.TagName },
        { str: ' ', token: null },
    ]);
});

test('trailing whitespace ends a replace modifier', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.org^$replace=/a/b/g ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens).toEqual([
        { str: '||', token: Token.Keyword },
        { str: 'example.org', token: null },
        { str: '^$replace', token: Token.Keyword },
        { str: '=/', token: Token.Operator },
        { str: 'a', token: Token.Regexp },
        { str: '/', token: Token.Operator },
        { str: 'b', token: Token.String },
        { str: '/', token: Token.Operator },
        { str: 'g', token: Token.Keyword },
        { str: ' ', token: null },
    ]);
});

test('trailing whitespace ends a urlskip modifier', async () => {
    const tokenize = await getTokenizer(wasm);
    const rule = '||example.org^$urlskip=/a/ ';
    const tokens = tokenize(rule);
    expect(tokens.map((t) => t.str).join('')).toBe(rule);
    expect(tokens).toEqual([
        { str: '||', token: Token.Keyword },
        { str: 'example.org', token: null },
        { str: '^$urlskip', token: Token.Keyword },
        { str: '=', token: Token.Operator },
        { str: '/', token: null },
        { str: 'a', token: Token.Regexp },
        { str: '/ ', token: null },
    ]);
});
