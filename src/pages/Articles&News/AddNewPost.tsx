
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export default function AddNewPost() {
    return (
        <div className="shadow-md p-4 bg-white rounded-md">
            <div className="mb-6 font-semibold text-gray-600">Add New Post</div>
            <div className="flex justify-between gap-4">
                <div className="w-3/4">
                    <div className=" ">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title (In Hindi)</label>
                        <ReactQuill className='h-28 mb-14' theme="snow" placeholder="Enter title in Hindi ..." />
                    </div>

                    <div className="">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title (In English)</label>
                        <ReactQuill theme="snow" className='h-28 mb-14' placeholder="Enter title in English ..." />
                    </div>

                    <div className="">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Synopsis</label>
                        <ReactQuill theme="snow" className='h-28 mb-14' placeholder="Enter synopsis" />
                    </div>

                    <div className="">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <ReactQuill theme="snow" className='h-28 mb-14' placeholder="Enter description" />
                    </div>




                    {/* Writers Section */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Writers
                        </label>
                        <input
                            type="text"
                            placeholder="Comma separated"
                            className="w-full border rounded px-3 py-2 focus:outline-none hover:border-red-500"
                        />
                        <div className="flex items-center mt-2">
                            <input
                                id="showWriter"
                                type="checkbox"
                                className="h-4 w-4 text-red-600  border-gray-300 rounded"
                            />
                            <label htmlFor="showWriter" className="ml-2 text-sm text-gray-700">
                                Show Writer On List Pages
                            </label>
                        </div>
                    </div>

                    {/* Lead Video URL Section */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Lead Video URL
                        </label>
                        <input
                            type="text"
                            placeholder="Enter video URL from YouTube, Vimeo or DailyMotion"
                            className="w-full border rounded px-3 py-2 focus:outline-none hover:border-red-500"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-4 justify-center">
                        <button className="flex items-center justify-center w-10 h-10 bg-teal-500 text-white rounded hover:bg-teal-600">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                                stroke="currentColor"
                                className="w-5 h-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 4.5v15m7.5-7.5h-15"
                                />
                            </svg>
                        </button>
                        <button className="flex items-center justify-center w-10 h-10 bg-teal-500 text-white rounded hover:bg-teal-600">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                                stroke="currentColor"
                                className="w-5 h-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9.75 6.75h4.5m-4.5 4.5h4.5m-7.5 4.5h10.5m2.25-10.5v12.75a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 18.75V6a2.25 2.25 0 012.25-2.25h9a2.25 2.25 0 012.25 2.25z"
                                />
                            </svg>
                        </button>
                    </div>





                </div>

                <div className="w-1/5">
                    {/* Save Button */}
                    <div className="mb-4">
                        <button className="bg-red-500 hover:bg-red-600 text-white py-2 px-4  rounded">
                            Save
                        </button>
                    </div>

                    {/* Story Type Dropdown */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Story Type</label>
                        <select
                            className="w-full border rounded px-3 py-2  focus:outline-none hover:border-red-500 "
                            defaultValue=""
                        >
                            <option value="" disabled>Choose...</option>
                            <option value="type1">Type 1</option>
                            <option value="type2">Type 2</option>
                        </select>
                    </div>

                    {/* Primary Category Dropdown */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Primary Category</label>
                        <select
                            className="w-full border rounded px-3 py-2 focus:outline-none  hover:border-red-500 "
                            defaultValue=""
                        >
                            <option value="" disabled>Choose...</option>
                            <option value="category1">Category 1</option>
                            <option value="category2">Category 2</option>
                        </select>
                    </div>

                    {/* Secondary Category with Scroll */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Category</label>
                        <div
                            className="max-h-[100px] overflow-y-auto p-2  rounded space-y-1"
                        >
                            <label className="block">
                                <input type="checkbox" value="meToo" className="mr-2" />
                                #MeToo
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category2" className="mr-2" />
                                अपनी बात
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category3" className="mr-2" />
                                अलोकिक विचार
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category3" className="mr-2" />
                                अलोकिक विचार
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category3" className="mr-2" />
                                अलोकिक विचार
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category3" className="mr-2" />
                                अलोकिक विचार
                            </label>
                            <label className="block">
                                <input type="checkbox" value="category3" className="mr-2" />
                                अलोकिक विचार
                            </label>
                            {/* Add more checkboxes as needed */}
                        </div>
                    </div>

                    {/* Reporter/Source Dropdown */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Reporter/Source (will appear in byline)</label>
                        <select
                            className="w-full border rounded px-3 py-2 focus:outline-none hover:border-red-500"
                            defaultValue=""
                        >
                            {/* <option className="" value="" disabled>
                                Choose...
                            </option> */}
                            <option className="hover:bg-red-500" value="source1">
                                Source 1
                            </option>
                            <option className="custom-hover" value="source2">
                                Source 2
                            </option>
                        </select>
                    </div>


                    {/* Contribution Amount Input */}
                    <div className='mb-4'>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Contribution Amount</label>
                        <input
                            type="text"
                            placeholder="Enter amount"
                            className="w-full border rounded px-3 py-2 focus:outline-none hover:border-red-500"
                        />
                    </div>


                        {/* Add Reporter Button */}
                        <div className="mb-4">
                            <button className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">
                                Add Reporter
                            </button>
                        </div>

                        {/* Translator/Other Dropdown */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Translator/Other
                            </label>
                            <p className="text-xs text-gray-500 mb-2">(Will NOT appear anywhere)</p>
                            <select
                                className="w-full border rounded px-3 py-2 focus:outline-none  hover:border-red-500"
                                defaultValue=""
                            >
                                <option value="" disabled>
                                    Choose...
                                </option>
                                <option value="translator1">Translator 1</option>
                                <option value="translator2">Translator 2</option>
                            </select>
                        </div>

                        {/* Translator/Other Amount */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Translator/Other Amount
                            </label>
                            <input
                                type="number"
                                defaultValue="0"
                                className="w-full border rounded px-3 py-2 focus:outline-none  hover:border-red-500"
                            />
                        </div>

                        {/* Add Lead Image Section */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Add Lead Image (Optional)
                            </label>
                            <div className="w-full h-32 border-dashed border-2 border-gray-300 rounded flex items-center justify-center cursor-pointer">
                                <span className="text-gray-500 text-lg">+</span>
                            </div>
                        </div>

                        {/* Photo Credits Input */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Photo Credits
                            </label>
                            <input
                                type="text"
                                placeholder="Enter photo credits"
                                className="w-full border rounded px-3 py-2 focus:outline-none  hover:border-red-500"
                            />
                        </div>

                        {/* Photo Caption Input */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Photo Caption
                            </label>
                            <input
                                type="text"
                                placeholder="Enter photo caption"
                                className="w-full border rounded px-3 py-2 focus:outline-none  hover:border-red-500"
                            />
                        </div>
                    



                </div>
            </div>
        </div>
    );
}
