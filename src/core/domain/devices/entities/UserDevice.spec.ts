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

    const result = UserDevice.create(props);

    expect(result.isFailure).toBeTruthy();
  });

  it('should return error for invalid type', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: '',
      lastLoggedInAt: new Date(),
      userId: 'user-id',
    };

    const result = UserDevice.create(props);

    expect(result.isFailure).toBeTruthy();
  });

  it('should return error for invalid user id', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: 'android',
      lastLoggedInAt: new Date(),
      userId: '',
    };

    const result = UserDevice.create(props);

    expect(result.isFailure).toBeTruthy();
  });

  it('should return error for invalid lastLoggedInAt', () => {
    const props = {
      token: faker.datatype.uuid(),
      type: 'android',
      lastLoggedInAt: faker.date.future(),
      userId: faker.datatype.uuid(),
    };

    const result = UserDevice.create(props);

    expect(result.isFailure).toBeTruthy();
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

    expect(device.isFailure).toBeFalsy();
    expect(device.isSuccess).toBeTruthy();

    const actualToken = device.getValue()?.token;
    const actualType = device.getValue()?.type;
    const actualLastLoggedIn = device.getValue()?.lastLoggedInAt;
    const actualUserId = device.getValue()?.userId;

    expect(actualToken).toEqual(token);
    expect(actualType).toEqual(type);
    expect(actualLastLoggedIn).toEqual(lastLoggedInAt);
    expect(actualUserId).toEqual(userId);
  });
});
