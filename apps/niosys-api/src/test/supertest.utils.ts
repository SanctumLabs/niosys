import supertest, { SuperTest, Test } from 'supertest';
import server from '../server';

export const agent: SuperTest<Test> = supertest(server.build());
