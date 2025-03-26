// import { useState } from "react";
// import { FaArrowLeftLong } from "react-icons/fa6";
// import { FiMail } from "react-icons/fi";
// import { Link } from "react-router-dom";


// const ForgotPassword = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [emailError, setEmailError] = useState<string | null>(null);

//   const validateEmail = (email: string) => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   const handleLogin = () => {
//     let isValid = true;

//     // Email validation
//     if (!email) {
//       setEmailError("Email is required");
//       isValid = false;
//     } else if (!validateEmail(email)) {
//       setEmailError("Please enter a valid email address");
//       isValid = false;
//     } else {
//       setEmailError(null);
//     }

//     // Password validation


//     if (isValid) {
//       console.log("Logging in with:", { email, password });
//       setEmail("");
//       setPassword("");
//     }
//   };


//   return (
//     <div className="h-screen flex justify-center items-center   bg-cover bg-no-repeat bg-center">
//       <div className=" w-full  h-full  flex justify-center flex-1 overflow-hidden ">
//         {/* Login Form */}
//         <div className="w-full lg:w-1/2   sm:py-10 sm:px-20 ">

//           <div className="flex justify-center items-center gap-5 ">

//             <img src="/images/logofull.png" alt="" className="" />
//           </div>
//           <div className=" mt-7">
//             <h1 className="text-2xl font-semibold ">
//               Forgot Password
//             </h1>
//             <span className="text-gray-500">If you forgot your password, then we’ll email you instructions to forgot your password.</span>

//           </div>


//           <div className="flex flex-col items-center">


//             <div className="w-full flex-1 mt-5">
//               <div className="container mx-auto relative ">
//                 {/* Email Input */}
//                 <label >Email Address</label>
//                 <input
//                   className="w-full px-5 py-3 mt-2 rounded-lg font-medium    border border-gray-500 focus:outline-red-400    text-sm   "
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//                 <FiMail className="absolute top-11 right-4 text-gray-700 " />

//                 {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}




//                 {/* Login Button */}
//                 <button
//                   onClick={handleLogin}
//                   className="mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg hover:bg-red-700 transition-all duration-300 flex items-center justify-center focus:outline-none"
//                 >
//                   <span className="ml-3">Submit</span>
//                 </button>

//                 {/* Sign Up Link */}
//                 <div className="text-md font-bold  text-gray-800   my-3 flex justify-center items-center gap-2">
//                 <FaArrowLeftLong /> Return to
//                   <Link to="/login" className=" pl-2 font-medium text-blue-600 hover:underline">
//                     Login
//                   </Link>
//                 </div>
//               </div>

//               <div className="text-center mt-6">
//               <p className="text-gray-500">   © {new Date().getFullYear()} - Camword Private Limited
//               </p>              </div>

//             </div>
//           </div>
//         </div>

//         {/* Side Image */}
//         <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
//           <div
//             className="w-full bg-cover bg-center h-full "
//           // style={{ backgroundImage: "url('/images/backgrounds/authside.png')" }}
//           />

//           <img src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view" alt="" className="w-full h-full" />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ForgotPassword;



// import { useState } from "react";
// import { FaArrowLeftLong } from "react-icons/fa6";
// import { FiMail } from "react-icons/fi";
// import { Link, useNavigate } from "react-router-dom";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import { Alert } from "antd";

// const ForgotPassword = () => {
//   const [email, setEmail] = useState("");
//   const [emailError, setEmailError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const validateEmail = (email: string) => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   const handleForgotPassword = async () => {
//     setEmailError(null);

//     let isValid = true;

//     if (!email) {
//       setEmailError("Email is required");
//       isValid = false;
//     } else if (!validateEmail(email)) {
//       setEmailError("Please enter a valid email address");
//       isValid = false;
//     }

//     if (!isValid) return;

//     setLoading(true);

//     try {
//       const result = await featuredFetch<ApiResult<any>>({
//         input: "auth/reset-password/send", // Make sure to replace with your actual endpoint
//         init: {
//           method: "POST",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ email }),
//         },
//       });

//       if (!result) throw new Error("No response received");

//       if (result.status === 1) {
//         // alert("Password reset instructions sent to your email");
//         <Alert message="Password reset instructions sent to your email" type="success" />;
//         // navigate("/login"); // Navigate to the login page
//       } else {
//         alert(result.message || "Failed to send password reset instructions");
//       }
//     } catch (error) {
//       console.error("Forgot Password error:", error);
//       alert("An error occurred while processing your request.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="h-screen flex justify-center items-center bg-cover bg-no-repeat bg-center">
//       <div className="w-full h-full flex justify-center flex-1 overflow-hidden">
//         {/* Forgot Password Form */}
//         <div className="w-full lg:w-1/2 sm:py-10 sm:px-20">
//           <div className="flex justify-center items-center gap-5">
//             <img src="/images/logofull.png" alt="Logo" />
//           </div>
//           <div className="mt-7">
//             <h1 className="text-2xl font-semibold">Forgot Password</h1>
//             <span className="text-gray-500">
//               If you forgot your password, we’ll email you instructions to reset it.
//             </span>
//           </div>

//           <div className="flex flex-col items-center">
//             <div className="w-full flex-1 mt-5">
//               <div className="container mx-auto relative">
//                 {/* Email Input */}
//                 <label>Email Address</label>
//                 <input
//                   className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//                 <FiMail className="absolute top-11 right-4 text-gray-700" />
//                 {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}

//                 {/* Submit Button */}
//                 <button
//                   onClick={handleForgotPassword}
//                   className={`mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg ${
//                     loading ? "opacity-50 cursor-not-allowed" : "hover:bg-red-700"
//                   } transition-all duration-300 flex items-center justify-center focus:outline-none`}
//                   disabled={loading}
//                 >
//                   {loading ? "Submitting..." : "Submit"}
//                 </button>

//                 {/* Return to Login Link */}
//                 <div className="text-md font-bold text-gray-800 my-3 flex justify-center items-center gap-2">
//                   <FaArrowLeftLong /> Return to
//                   <Link to="/login" className="pl-2 font-medium text-blue-600 hover:underline">
//                     Login
//                   </Link>
//                 </div>
//               </div>

//               <div className="text-center mt-6">
//                 <p className="text-gray-500">© {new Date().getFullYear()} - Camword Private Limited</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Side Image */}
//         <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
//           <img
//             src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view"
//             alt="Forgot Password"
//             className="w-full h-full"
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ForgotPassword;



import { useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiMail } from "react-icons/fi";
import { Link } from "react-router-dom";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { message } from "antd";  // Import Ant Design notification

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleForgotPassword = async () => {
    setEmailError(null);

    let isValid = true;

    if (!email) {
      setEmailError("Email is required");
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);

    try {
      const result = await featuredFetch<ApiResult<any>>({
        input: "auth/reset-password/send", // Replace with your actual endpoint
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      });

      if (!result) throw new Error("No response received");

      if (result.status === 1) {
        message.success(
          "Password reset instructions sent to your email");
        setEmail(""); // Clear the email input
        //  navigate("/login"); // Redirect to the login page after success
      } else {
        message.error(result.message || "Failed to send password reset instructions");
      }
    } catch (error: any) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-cover bg-no-repeat bg-center">
      <div className="w-full h-full flex justify-center flex-1 overflow-hidden">
        {/* Forgot Password Form */}
        <div className="relative w-full lg:w-1/2 sm:py-10 sm:px-20">
          <div className="flex justify-center items-center gap-5">
            <img src="/images/logofull.png" alt="Logo" />
          </div>
          <div className="mt-7">
            <h1 className="text-2xl font-semibold">Forgot Password</h1>
            <span className="text-gray-500">
              If you forgot your password, we’ll email you instructions to reset it.
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-full flex-1 mt-5">
              <div className="container mx-auto relative">
                {/* Email Input */}
                <label>Email Address</label>
                <input
                  className="w-full px-5 py-3 mt-2 rounded-lg font-medium border border-gray-500 focus:outline-red-400 text-sm"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <FiMail className="absolute top-11 right-4 text-gray-700" />
                {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}

                {/* Submit Button */}
                <button
                  onClick={handleForgotPassword}
                  className={`mt-5 tracking-wide font-semibold bg-red-600 text-gray-100 w-full py-2 rounded-lg ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-red-700"
                    } transition-all duration-300 flex items-center justify-center focus:outline-none`}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit"}
                </button>

                {/* Return to Login Link */}
                <div className="text-md font-bold text-gray-800 my-3 flex justify-center items-center ">
                  <FaArrowLeftLong /> Return to
                  <Link to="/login" className=" font-medium text-blue-600 hover:underline">
                    Login
                  </Link>
                </div>
              </div>
              <div className=" flex items-center ">
                <p className=" absolute bottom-3 left-20 text-gray-500 text-sm font-semibold">
                  © {new Date().getFullYear()} - Camword Private Limited
                </p>


                <p className="text-gray-500 text-sm  absolute bottom-3 right-20 ">
                  <a
                    href="https://www.technovaticsolutions.com/"
                    target="_blank"
                    // rel="noopener noreferrer"
                    className="text-red-500 hover:underline font-semibold"
                  >
                    Powered by <span className="font-bold">Page Engine</span> 
                    </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Side Image */}
        <div className="hidden lg:flex flex-1 items-center justify-center bg-contain bg-center bg-no-repeat">
          <img
            src="https://cdn.create.vista.com/api/media/small/202518270/stock-photo-stack-newspapers-side-view"
            alt="Forgot Password"
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
