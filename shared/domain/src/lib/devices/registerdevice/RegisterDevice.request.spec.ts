import { faker } from '@faker-js/faker';
import RegisterDeviceRequest from './RegisterDevice.request';

describe('RegisterDeviceRequest', () => {
  it('should throw error if there is a validation error with invalid token provided', () => {
    const token = '';
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    expect(() => {
      new RegisterDeviceRequest({
        token,
        type,
        lastLoggedInAt,
        userId,
      });
    }).toThrowError();
  });

  it('should throw error if there is a validation error with invalid device type provided', () => {
    const token = faker.datatype.uuid();
    const type = '';
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    expect(() => {
      new RegisterDeviceRequest({
        token,
        type,
        lastLoggedInAt,
        userId,
      });
    }).toThrowError();
  });

  it('should throw error if there is a validation error with invalid last logged in provided, i.e. in the future', async () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.future();
    const userId = faker.datatype.uuid();

    expect(() => {
      new RegisterDeviceRequest({
        token,
        type,
        lastLoggedInAt,
        userId,
      });
    }).toThrowError();
  });

  it('should throw error if there is a validation error with invalid userID provided', () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = '';

    expect(() => {
      new RegisterDeviceRequest({
        token,
        type,
        lastLoggedInAt,
        userId,
      });
    }).toThrowError();
  });

  it('should not throw error if there is a no validation error', () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    expect(() => {
      new RegisterDeviceRequest({
        token,
        type,
        lastLoggedInAt,
        userId,
      });
    }).not.toThrowError();
  });
});
