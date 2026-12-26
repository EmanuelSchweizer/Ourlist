import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { SignUpForm } from "@/features/auth/components/forms/SignUpForm";
import { AuthCard } from "@/features/auth/components/AuthCard";

export const SignUpPage = () => {
    return (
        <AuthCard title="Create Account">
            <GoogleSignInButton label="Sign up with Google" />
            <p className="text-sm font-semibold text-muted">Or</p>
            <SignUpForm />
        </AuthCard>
    );
};

export default SignUpPage;
