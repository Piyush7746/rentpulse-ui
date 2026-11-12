const Pagination = ({
    currentPage,
    totalPages,
    totalResults,
    recordsPerPage,
    indexOfFirstRecord,
    indexOfLastRecord,
    onPageChange
}) => {
    if (totalPages <= 1) return null
    return (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
                <button
                    onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border rounded-md disabled:bg-gray-100"
                >
                    Prev
                </button>
                <button
                    onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="ml-3 px-4 py-2 border rounded-md disabled:bg-gray-100"
                >
                    Next
                </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{indexOfFirstRecord + 1}</span> to
                    <span className="font-medium">{Math.min(indexOfLastRecord, totalResults)}</span>
                    of <span className="font-medium">{totalResults}</span> results
                </p>
                <nav className="inline-flex rounded-md shadow-sm -space-x-px">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                        let p = i + 1
                        if (totalPages > 5) {
                            if (currentPage > 3) p = currentPage - 2 + i;
                            if (currentPage >= totalPages - 2) p = totalPages - 4 + i
                        }
                        return (
                            <button
                                key={p}
                                onClick={() => onPageChange(p)}
                                className={`px-4 py-2 border text-sm font-medium 
                                    ${currentPage === p
                                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                        : 'bg-white hover:bg-gray-50'}`}
                            >
                                {p}
                            </button>
                        )
                    })}
                </nav>
            </div>
        </div>
    )
}

export default Pagination
