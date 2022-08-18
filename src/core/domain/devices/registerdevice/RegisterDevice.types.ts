export type RegisterDeviceRequest = {
  token: string;
  type: string;
  userId: string;
  lastLoggedInAt: Date;
};
