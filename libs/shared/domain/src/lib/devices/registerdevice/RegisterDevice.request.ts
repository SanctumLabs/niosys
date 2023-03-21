type RegisterDeviceRequestProps = {
  token: string;
  type: string;
  userId: string;
  lastLoggedInAt: Date;
};

export default class RegisterDeviceRequest {
  token: string;
  type: string;
  userId: string;
  lastLoggedInAt: Date;

  constructor(props: RegisterDeviceRequestProps) {
    const now = new Date();
    const { token, type, userId, lastLoggedInAt } = props;

    if (!token) {
      throw new Error(`Invalid token ${token} provided`);
    }

    if (!type) {
      throw new Error(`Invalid type ${type} provided`);
    }

    if (!userId) {
      throw new Error(`Invalid UserId ${userId} provided`);
    }

    if (now.getTime() < lastLoggedInAt.getTime()) {
      throw new Error(
        `Invalid lastLoggedInAt ${lastLoggedInAt} provided. Date can not be in the future`,
      );
    }

    this.token = token;
    this.type = type;
    this.userId = userId;
    this.lastLoggedInAt = lastLoggedInAt;
  }
}
