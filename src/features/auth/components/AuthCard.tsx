import { Card } from "@heroui/react";

interface Props {
    title: string;
    children: React.ReactNode;
}

export const AuthCard = ({ title, children }: Props) => (
    <div className="h-full overflow-y-auto px-4 py-4 sm:py-10">
        <Card className="mx-auto w-full gap-6 rounded-[28px] border border-border bg-white px-5 py-7 text-ink shadow-none sm:max-w-md sm:p-8">
            <Card.Header>
                <h2 className="text-center text-[28px] font-extrabold">{title}</h2>
            </Card.Header>
            <Card.Content className="flex flex-col items-center gap-4">{children}</Card.Content>
        </Card>
    </div>
);
