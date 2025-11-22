export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="w-full max-w-sm bg-white rounded-xl shadow-md p-6 space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 text-center">{title}</h2>
            {children}
        </div>
    );
}