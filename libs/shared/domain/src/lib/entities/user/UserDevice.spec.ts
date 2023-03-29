import { faker } from '@faker-js/faker';
import UserDevice from './UserDevice';

describe('UserDevice', () => {
  it('should return error for invalid token', () => {
    const props = {
      token: '',
      type: '',
      lastLoggedInAt: new Date(),
      userId: 'user-id',
    };

    expect(() => UserDevice.create(props)).toThrowError();
  });

  it('should return error for invalid type', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: '',
      lastLoggedInAt: new Date(),
      userId: 'user-id',
    };

    expect(() => UserDevice.create(props)).toThrowError();
  });

  it('should return error for invalid user id', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: 'android',
      lastLoggedInAt: new Date(),
      userId: '',
    };

    expect(() => UserDevice.create(props)).toThrowError();
  });

  it('should return error for invalid lastLoggedInAt', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: 'android',
      lastLoggedInAt: faker.date.future(),
      userId: faker.datatype.uuid(),
    };

    expect(() => UserDevice.create(props)).toThrowError();
  });

  it('should return value with valid props', () => {
    const token = faker.datatype.uuid();
    const type = 'android';
    const lastLoggedInAt = new Date();
    const userId = faker.datatype.uuid();

    const props = {
      token,
      type,
      lastLoggedInAt,
      userId,
    };

    const device = UserDevice.create(props);

    expect(device.token).toEqual(token);
    expect(device.type).toEqual(type);
    expect(device.lastLoggedInAt).toEqual(lastLoggedInAt);
    expect(device.userId).toEqual(userId);
  });
});
