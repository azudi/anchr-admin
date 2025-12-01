export enum Role {
  USER = "user",
  MERCHANT = "merchant",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin"
}

export interface NotificationSettings {
  receiveNotification: boolean;
  receiveEmails: boolean;
  receiveSms: boolean;
}

export interface BusinessVerification {
  isVerified: boolean;
  businessName?: string;
  regNumber?: string;
  document?: string;
  verifiedAt?: string;
}

export interface User {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  roles: Role[];
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
  notificationSettings?: NotificationSettings;
  businessVerification?: BusinessVerification;
}

export interface PaginatedUsersResponse {
  data: User[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

export type UserDetail = User;
