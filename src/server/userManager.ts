import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const USERS_DB_FILE = path.join(DATA_DIR, 'mallora_users_db.json');

export type UserRole = 'CUSTOMER' | 'STORE_OWNER' | 'ADMIN';

export interface UserAddress {
  id: string;
  title: string;
  street: string;
  area: string;
  city: string;
  pincode: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  storeId?: string; // Required for STORE_OWNER
  phone?: string;
  addresses: UserAddress[];
  createdAt: string;
}

interface UsersDatabaseSchema {
  users: UserAccount[];
  sessions: Record<string, string>; // token -> userId
  resetTokens: Record<string, { email: string; expiresAt: number }>;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

function getInitialUsers(): UsersDatabaseSchema {
  ensureDataDir();
  const saltAdmin = crypto.randomBytes(16).toString('hex');
  const saltOwner = crypto.randomBytes(16).toString('hex');
  const saltCust = crypto.randomBytes(16).toString('hex');

  const users: UserAccount[] = [
    {
      id: 'usr-admin-1',
      name: 'MALLORA Super Admin',
      email: 'admin@mallora.com',
      passwordHash: hashPassword('Admin@123', saltAdmin),
      salt: saltAdmin,
      role: 'ADMIN',
      phone: '+91 99999 00001',
      addresses: [
        {
          id: 'addr-adm-1',
          title: 'Mallora Executive HQ',
          street: '12th Floor, Orion Towers',
          area: 'MG Road',
          city: 'Bengaluru',
          pincode: '560001',
        },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-owner-1',
      name: 'Max Fashion Store Manager',
      email: 'max.owner@mallora.com',
      passwordHash: hashPassword('Owner@123', saltOwner),
      salt: saltOwner,
      role: 'STORE_OWNER',
      storeId: 'max-fashion',
      phone: '+91 98888 11112',
      addresses: [
        {
          id: 'addr-own-1',
          title: 'Max Store Stockroom',
          street: 'Floor 1, North Promenade',
          area: 'Orion Mall',
          city: 'Bengaluru',
          pincode: '560055',
        },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-cust-1',
      name: 'Ananya Sharma',
      email: 'customer@mallora.com',
      passwordHash: hashPassword('Customer@123', saltCust),
      salt: saltCust,
      role: 'CUSTOMER',
      phone: '+91 98765 43210',
      addresses: [
        {
          id: 'addr-cst-1',
          title: 'Home Residence',
          street: 'Flat 402, Green Glen Layout',
          area: 'Bellandur',
          city: 'Bengaluru',
          pincode: '560103',
        },
      ],
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    users,
    sessions: {},
    resetTokens: {},
  };
}

let usersCache: UsersDatabaseSchema | null = null;

function loadUsersDb(): UsersDatabaseSchema {
  if (usersCache) return usersCache;
  ensureDataDir();
  try {
    if (fs.existsSync(USERS_DB_FILE)) {
      const raw = fs.readFileSync(USERS_DB_FILE, 'utf-8');
      usersCache = JSON.parse(raw);
      return usersCache!;
    }
  } catch {
    // fallback
  }
  usersCache = getInitialUsers();
  saveUsersDb();
  return usersCache;
}

function saveUsersDb() {
  ensureDataDir();
  if (usersCache) {
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify(usersCache, null, 2), 'utf-8');
  }
}

export class UserManager {
  static getAllUsers(): Omit<UserAccount, 'passwordHash' | 'salt'>[] {
    const db = loadUsersDb();
    return db.users.map(({ passwordHash, salt, ...rest }) => rest);
  }

  static findByEmail(email: string): UserAccount | undefined {
    const db = loadUsersDb();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  static findById(id: string): UserAccount | undefined {
    const db = loadUsersDb();
    return db.users.find((u) => u.id === id);
  }

  static register(
    name: string,
    email: string,
    password: string,
    role: UserRole,
    storeId?: string,
    phone?: string
  ): { success: boolean; user?: Omit<UserAccount, 'passwordHash' | 'salt'>; token?: string; error?: string } {
    const db = loadUsersDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Email address is already registered.' };
    }

    if (role === 'STORE_OWNER' && !storeId) {
      return { success: false, error: 'Store ID is required for Store Owner accounts.' };
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const newUser: UserAccount = {
      id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      salt,
      role,
      storeId: role === 'STORE_OWNER' ? storeId : undefined,
      phone: phone || '',
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveUsersDb();

    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = newUser.id;
    saveUsersDb();

    const { passwordHash: _, salt: __, ...safeUser } = newUser;
    return { success: true, user: safeUser, token };
  }

  static login(
    email: string,
    password: string
  ): { success: boolean; user?: Omit<UserAccount, 'passwordHash' | 'salt'>; token?: string; error?: string } {
    const db = loadUsersDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const testHash = hashPassword(password, user.salt);
    if (testHash !== user.passwordHash) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = user.id;
    saveUsersDb();

    const { passwordHash: _, salt: __, ...safeUser } = user;
    return { success: true, user: safeUser, token };
  }

  static verifyToken(token: string): Omit<UserAccount, 'passwordHash' | 'salt'> | null {
    if (!token) return null;
    const db = loadUsersDb();
    const userId = db.sessions[token];
    if (!userId) return null;
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;

    const { passwordHash: _, salt: __, ...safeUser } = user;
    return safeUser;
  }

  static logout(token: string): boolean {
    const db = loadUsersDb();
    if (db.sessions[token]) {
      delete db.sessions[token];
      saveUsersDb();
      return true;
    }
    return false;
  }

  static createPasswordResetToken(email: string): { success: boolean; resetToken?: string; error?: string } {
    const db = loadUsersDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      // Return success even if email not found for privacy
      return { success: true, resetToken: 'mock-reset-token-' + Date.now() };
    }
    const resetToken = crypto.randomBytes(20).toString('hex');
    db.resetTokens[resetToken] = {
      email: user.email,
      expiresAt: Date.now() + 30 * 60 * 1000, // 30 mins
    };
    saveUsersDb();
    return { success: true, resetToken };
  }

  static resetPassword(resetToken: string, newPass: string): { success: boolean; error?: string } {
    const db = loadUsersDb();
    const entry = db.resetTokens[resetToken];
    if (!entry || entry.expiresAt < Date.now()) {
      return { success: false, error: 'Password reset token is invalid or expired.' };
    }
    const user = db.users.find((u) => u.email.toLowerCase() === entry.email.toLowerCase());
    if (!user) {
      return { success: false, error: 'User account not found.' };
    }

    user.salt = crypto.randomBytes(16).toString('hex');
    user.passwordHash = hashPassword(newPass, user.salt);
    delete db.resetTokens[resetToken];
    saveUsersDb();
    return { success: true };
  }
}
