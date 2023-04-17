import 'reflect-metadata';
import 'setimmediate';
import dotenv from 'dotenv';
import { TextDecoder, TextEncoder } from 'util';
global.TextEncoder = TextEncoder;
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
global.TextDecoder = TextDecoder;
dotenv.config({ path: './.env.test' });
