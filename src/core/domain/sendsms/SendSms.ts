import types from '@di/modules';
import { inject, injectable } from 'inversify';
import UseCase from '../usecase/UseCase';

export default class SendSms implements UseCase<> {}