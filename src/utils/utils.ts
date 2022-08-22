import mapKeys from 'lodash/mapKeys';
import camelCase from 'lodash/camelCase';
import snakeCase from 'lodash/snakeCase';
import phoneLib from 'google-libphonenumber';
import logger from '@logger';

const phoneUtil = phoneLib.PhoneNumberUtil.getInstance();

/**
 * Returns the same object with the keys camel cased
 * @param {Object} obj input object
 * @returns {Object} object with the keys camel cased
 * */
export const camelCaseObjectKeys = (
  obj: Record<string | number, unknown>,
): Record<string | number, unknown> => {
  return mapKeys(obj, (v, k) => camelCase(k));
};

/**
 * Returns the same object with the keys snake cased
 * @param {Object} obj input object
 * @returns {Object} object with the keys snake cased
 * */
export const snakeCaseObjectKeys = (
  obj: Record<string | number, unknown>,
): Record<string | number, unknown> => {
  return mapKeys(obj, (v, k) => snakeCase(k));
};

/**
 * checks if an email address is valid
 * @param {string} email input
 * @returns {boolean} true if valid, false if not
 * */
export const isEmailValid = (email: string): boolean => {
  const re =
    /^(([^<>()\\[\]\\.,;:\s@"]+(\.[^<>()\\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(email);
};

export const isPhoneValid = (phoneNumber: string): boolean => {
  try {
    const phone = phoneUtil.parse(phoneNumber);
    return phoneUtil.isPossibleNumber(phone);
  } catch (error) {
    logger.error(`Failed to validate phone number ${phoneNumber}`, error);
    return false;
  }
};
