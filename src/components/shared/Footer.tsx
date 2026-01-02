export function Footer() {
    return (
        <footer className="border-t py-6 md:py-0 text-center text-sm text-muted-foreground bg-secondary/5 mt-auto">
            <div className="container flex h-16 items-center justify-center">
                <p>&copy; {new Date().getFullYear()} HydroFlow. Built with Next.js & Shadcn UI.</p>
            </div>
        </footer>
    )
}
    