export type Role = 'customer' | 'admin';

export type User = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: Role;
  createdAt: Date;
};

export type UserRow = Omit<User, 'createdAt'> & {
  created_at: Date;
};

export const userFields = 'id, name, phone, email, role, created_at';

export function userFromRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}
