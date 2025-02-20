
export default function Permissiondenied() {
    return (
        <>
            <div className="flex flex-col items-center justify-center h-full bg-gray-100">
                <h1 className="text-6xl font-bold text-red-600">403</h1>
                <p className="text-xl text-red-600 mt-4">You do not have permission to access this page.</p>
                
            </div>
        </>
    )
}