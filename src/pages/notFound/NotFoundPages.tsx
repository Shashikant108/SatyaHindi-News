
export default function NotFoundPages() {
    return (
        <>
            <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
                <h1 className="text-6xl font-bold text-gray-800">404</h1>
                <p className="text-xl text-gray-600 mt-4">Oops! Page not found.</p>
                <a
                    href="/"
                    className="mt-6 px-6 py-3 text-white bg-red-600 rounded-lg shadow hover:bg-red-700"
                >
                    Go to Homepage
                </a>
            </div>
        </>
    )
}
