interface AdminPageHeaderProps {
    title: string;
    description: string;
}

export function AdminPageHeader({ title, description }: AdminPageHeaderProps) {
    return (
        <div>
            <h1 className="text-3xl font-bold text-gradient">{title}</h1>
            <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
    );
}
