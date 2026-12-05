export type UserRole = "admin" | "guru" | "wali-kelas" | "orangtua" | "siswa";

export type User = {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
    roles: UserRole[];
};

export interface LoginPayload {
    email: string;
    password: string;
}

export type SharedData = {
    auth: Auth;
};
