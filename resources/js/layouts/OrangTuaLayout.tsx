import { AuthLayout } from "./AuthLayout";
import type { ReactNode } from "react";

export const OrangTuaLayout = ({ children }: { children?: ReactNode }) => (
    <AuthLayout role="orangtua">{children}</AuthLayout>
);
