import { SignInForm } from "@/features/auth/components/forms/SignInForm";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { DemoSignInButton } from "@/features/auth/components/DemoSignInButton";
import { SignUpLink } from "@/features/auth/components/SignUpLink";

export const SignInPage = () => {
    return (
        <AuthCard title="Sign In">
            <GoogleSignInButton />
            <p className="text-sm font-semibold text-muted">Or</p>
            <SignInForm />
            <p className="mt-2 text-center text-sm font-medium text-muted">
                New here?{" "}
                <SignUpLink />
            </p>
            <DemoSignInButton />
        </AuthCard>
    )
}

export default SignInPage;
