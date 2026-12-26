import { SignInForm } from "@/features/auth/components/forms/SignInForm";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { DemoSignInButton } from "@/features/auth/components/DemoSignInButton";
import { AUTH_LINK_CLASSES } from "@/features/auth/components/authStyles";
import Link from "next/link";

export const SignInPage = () => {
    return (
        <AuthCard title="Sign In">
            <GoogleSignInButton />
            <p className="text-sm font-semibold text-muted">Or</p>
            <SignInForm />
            <p className="mt-2 text-center text-sm font-medium text-muted">
                New here?{" "}
                <Link href="/signUp" className={AUTH_LINK_CLASSES}>
                    Create an account
                </Link>
            </p>
            <DemoSignInButton />
        </AuthCard>
    )
}

export default SignInPage;
